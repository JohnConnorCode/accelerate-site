"use client";

import {
  ArrowRight,
  Calculator,
  Check,
  FileText,
  Mail,
  MessageSquare,
  Receipt,
  StickyNote,
  Table2,
  Voicemail,
  Hand,
} from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentType, PointerEvent as ReactPointerEvent } from "react";
import { sections, type PointIcon, type ToolIcon } from "@/content/home-draft-sections";
import { usePhone, useSwipe } from "./phone";
import { reveal, step } from "./reveal";

type Glyph = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

const toolIcons: Record<ToolIcon, Glyph> = {
  books: Calculator,
  sheet: Table2,
  texts: MessageSquare,
  email: Mail,
  receipts: Receipt,
  voicemail: Voicemail,
  notes: StickyNote,
};

const pointIcons: Record<PointIcon, Glyph> = {
  lease: FileText,
  rent: MessageSquare,
  repair: Hand,
};

/** How far each tool chip sits off its place in the row (px) and how it is tilted (degrees), so the
 * pile reads as untidy. Fixed, so the server and the browser draw the same picture. */
const scatter = [
  { x: -8, y: 6, r: -4 },
  { x: 10, y: -8, r: 3 },
  { x: -4, y: -4, r: 6 },
  { x: 12, y: 8, r: -3 },
  { x: -10, y: 4, r: 4 },
  { x: 6, y: -6, r: -6 },
  { x: -2, y: 10, r: 2 },
];

/** The tour, in milliseconds from the start of one pair. The chip lifts and rings and the label
 * crossfades in at 0; the dot is already on the chip and leaves at DEPART; it lands TRAVEL later,
 * when the row tints and its check pops; at SETTLE everything rests; the next pair starts at STEP. */
const DEPART = 200;
const TRAVEL = 900;
const LAND = DEPART + TRAVEL;
const SETTLE = 2300;
const STEP = 2600;
/** A short beat before the first pair, so the section is seen before it moves. */
const FIRST = 350;
/** After the pointer leaves a pair the tour waits this long; a tap on a touch screen holds longer,
 * because there is no "leave" to wait for. */
const RESUME = 2000;
const TAP_HOLD = 3500;
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

/** The phone's two-state card. Every chip flies to its row in FLY ms, one after another GAP ms
 * apart, so the seven land in about a second; the card flips by itself every FLIP_MS while it is
 * on screen, until the visitor takes over. K is how much further the chips are scattered on a phone
 * (the stylesheet reads the same number as --ba-k). */
const FLY = 560;
const GAP = 70;
const FLIP_MS = 3200;
const K = 1.6;
type Mode = "today" | "after";

interface View {
  /** The pair whose chip and row are lit (null while the tour settles between pairs). */
  lit: number | null;
  /** The pair named under the arrow; it stays through the settle so the words only crossfade. */
  named: number | null;
  /** Whether the dot has arrived and the row is tinted. */
  landed: boolean;
}
const BLANK: View = { lit: null, named: null, landed: false };

/** Section 1. A plain comparison that always reads: seven tools scattered on the left, the same
 * seven as tidy rows of one property on the right. Both panels and the line under the arrow are
 * drawn in full from the server HTML, so with no script, or under reduced motion, nothing is
 * missing. With script, a calm tour walks the seven pairs while the section is on screen: a chip
 * lifts, a dot carries it across the arrow to the row it became, the row tints and its check pops,
 * and the line under the arrow names the pair. Hovering, focusing or tapping a chip or a row holds
 * that pair (the tour waits, then resumes). */
export function BeforeAfter() {
  const copy = sections.beforeAfter;
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const flight = useRef<Animation | null>(null);
  const cursor = useRef(0);
  const resume = useRef<number | undefined>(undefined);
  /** Which side the pointer is on, so a held row sends the dot back to its chip. */
  const backFrom = useRef<"chip" | "row">("chip");

  const [onScreen, setOnScreen] = useState(false);
  const [tabOn, setTabOn] = useState(true);
  const [calm, setCalm] = useState(true);
  const [wide, setWide] = useState(false);
  const [held, setHeld] = useState<number | null>(null);
  const [view, setView] = useState<View>(BLANK);
  // The phone's card: which side shows, how many rows have landed, and whether it flips by itself.
  const phone = usePhone();
  const [mode, setMode] = useState<Mode>("today");
  const [landed, setLanded] = useState(0);
  const [auto, setAuto] = useState(true);
  const shown = useRef<Mode>("today");
  const flights = useRef<Animation[]>([]);
  const landTimers = useRef<number[]>([]);

  // The things the tour depends on: is the section on screen, is the tab showing, how much motion
  // does the visitor want, and is there room (side by side) for the dot to travel.
  useEffect(() => {
    const element = root.current;
    const watch =
      element && "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) setOnScreen(entry.isIntersecting);
            },
            { threshold: 0.15 },
          )
        : null;
    if (element) watch?.observe(element);
    const shown = () => setTabOn(document.visibilityState !== "hidden");
    shown();
    document.addEventListener("visibilitychange", shown);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const room = window.matchMedia("(min-width: 900px)");
    const sync = () => {
      setCalm(motion.matches);
      setWide(room.matches);
    };
    sync();
    motion.addEventListener("change", sync);
    room.addEventListener("change", sync);
    return () => {
      watch?.disconnect();
      document.removeEventListener("visibilitychange", shown);
      motion.removeEventListener("change", sync);
      room.removeEventListener("change", sync);
    };
  }, []);

  const running = onScreen && tabOn && !calm && !phone;

  /** Send the dot between a chip and its row, by way of the arrow, measured against the compare
   * box so it follows the layout at any width. Returns false when there is no dot to send. */
  const fly = useCallback((index: number, back: boolean) => {
    const box = root.current;
    const dotEl = dot.current;
    if (!box || !dotEl || typeof dotEl.animate !== "function") return false;
    const chip = box.querySelector<HTMLElement>(`[data-ba-chip="${index}"]`);
    // The dot lands on the tool's own icon in the row: the same glyph, where the tool now lives.
    const slot = box.querySelector<HTMLElement>(`[data-ba-row="${index}"] .ba-row-icon`);
    const hub = box.querySelector<HTMLElement>(".ba-link-icon");
    if (!chip || !slot || !hub) return false;
    const frame = box.getBoundingClientRect();
    const centre = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2 - frame.left,
        y: rect.top + rect.height / 2 - frame.top,
      };
    };
    const from = centre(back ? slot : chip);
    const via = centre(hub);
    const to = centre(back ? chip : slot);
    const first = Math.hypot(via.x - from.x, via.y - from.y);
    const second = Math.hypot(to.x - via.x, to.y - via.y);
    const at = (point: { x: number; y: number }) => `translate(${point.x}px, ${point.y}px)`;
    flight.current?.cancel();
    dotEl.style.transform = at(from);
    flight.current = dotEl.animate(
      [
        { transform: at(from), offset: 0 },
        { transform: at(via), offset: first / Math.max(first + second, 1) },
        { transform: at(to), offset: 1 },
      ],
      { duration: TRAVEL, delay: DEPART, easing: EASE, fill: "both" },
    );
    return true;
  }, []);

  // The one scheduler. A held pair wins; otherwise, while the tour may run, it walks the pairs.
  // Every timer and the dot are cleared when anything it depends on changes.
  useEffect(() => {
    const timers: number[] = [];
    const later = (run: () => void, ms: number) => {
      timers.push(window.setTimeout(run, ms));
    };
    const dotEl = dot.current;
    const hideDot = () => {
      flight.current?.cancel();
      flight.current = null;
      dotEl?.removeAttribute("data-on");
    };

    /** Light one pair: chip and label now, the dot across, then the row. `back` is a row held by
     * the pointer: the row is already lit and the dot runs the other way. */
    const play = (index: number, back: boolean, settle: boolean) => {
      setView({ lit: index, named: index, landed: back || calm || phone });
      if (calm) return;
      const sent = wide && fly(index, back);
      if (sent) dotEl?.setAttribute("data-on", "");
      later(() => {
        dotEl?.removeAttribute("data-on");
        setView((current) => (current.lit === index ? { ...current, landed: true } : current));
      }, LAND);
      if (settle)
        later(() => {
          hideDot();
          setView((current) => ({ ...current, lit: null, landed: false }));
        }, SETTLE);
    };

    if (held !== null) {
      play(held, backFrom.current === "row", false);
      cursor.current = (held + 1) % copy.tools.length;
      return () => {
        timers.forEach(window.clearTimeout);
        hideDot();
      };
    }
    if (!running) return () => hideDot();

    let index = cursor.current;
    const lap = () => {
      play(index, false, true);
      later(() => {
        index = (index + 1) % copy.tools.length;
        cursor.current = index;
        lap();
      }, STEP);
    };
    later(() => {
      setView(BLANK);
      lap();
    }, FIRST);
    return () => {
      timers.forEach(window.clearTimeout);
      hideDot();
    };
  }, [held, running, calm, wide, phone, fly, copy.tools.length]);

  useEffect(() => () => window.clearTimeout(resume.current), []);

  /** Show one side of the phone card. A visitor's own flip (a button or a swipe) ends the self-flip. */
  const flipTo = useCallback((next: Mode, manual: boolean) => {
    if (manual) {
      setAuto(false);
      window.clearTimeout(resume.current);
      setHeld(null);
    }
    setMode(next);
  }, []);

  // The flip: measure each chip and the row it became (First and Last), then animate the chip's
  // transform between them (Invert and Play). Rows check as the chips arrive. Reduced motion swaps
  // the two sides at once.
  useLayoutEffect(() => {
    if (!phone || shown.current === mode) return;
    shown.current = mode;
    landTimers.current.forEach(window.clearTimeout);
    landTimers.current = [];
    flights.current.forEach((animation) => animation.cancel());
    flights.current = [];
    const box = root.current;
    if (!box || calm) return;
    const centre = (rect: DOMRect) => ({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    box.querySelectorAll<HTMLElement>(".ba-piece").forEach((piece, index) => {
      const slot = box.querySelector<HTMLElement>(`[data-ba-row="${index}"] .ba-row-icon`);
      if (!slot || typeof piece.animate !== "function") return;
      const at = scatter[index] ?? scatter[0]!;
      const from = centre(piece.getBoundingClientRect());
      const to = centre(slot.getBoundingClientRect());
      const home = `translate(${at.x * K}px, ${at.y * K}px) rotate(${at.r}deg)`;
      const away = `translate(${at.x * K + to.x - from.x}px, ${at.y * K + to.y - from.y}px) rotate(0deg) scale(0.3)`;
      const forward = mode === "after";
      const animation = piece.animate(
        forward
          ? [
              { transform: home, opacity: 1, visibility: "visible", offset: 0 },
              { opacity: 1, visibility: "visible", offset: 0.7 },
              { transform: away, opacity: 0, visibility: "visible", offset: 1 },
            ]
          : [
              { transform: away, opacity: 0, visibility: "visible", offset: 0 },
              { opacity: 1, visibility: "visible", offset: 0.3 },
              { transform: home, opacity: 1, visibility: "visible", offset: 1 },
            ],
        { duration: FLY, delay: index * GAP, easing: EASE, fill: "both" },
      );
      animation.onfinish = () => animation.cancel();
      flights.current.push(animation);
      if (forward) {
        landTimers.current.push(
          window.setTimeout(
            () => setLanded((count) => Math.max(count, index + 1)),
            index * GAP + FLY * 0.8,
          ),
        );
      }
    });
    // Going back to today empties the rows (below); the count starts again from none.
    if (mode === "today") landTimers.current.push(window.setTimeout(() => setLanded(0), 0));
  }, [mode, phone, calm, copy.tools.length]);

  // Self-flip while the card is on screen and nobody is holding a pair.
  useEffect(() => {
    if (!phone || calm || !auto || !onScreen || !tabOn || held !== null) return;
    const timer = window.setTimeout(
      () => setMode((current) => (current === "today" ? "after" : "today")),
      FLIP_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phone, calm, auto, onScreen, tabOn, held, mode]);

  useEffect(
    () => () => {
      landTimers.current.forEach(window.clearTimeout);
      flights.current.forEach((animation) => animation.cancel());
    },
    [],
  );

  // A swipe left shows the new way, a swipe right shows today; the two buttons do the same.
  useSwipe(root, (direction) => flipTo(direction === -1 ? "after" : "today", true), phone);

  const hold = (index: number, side: "chip" | "row", letGo?: number) => {
    window.clearTimeout(resume.current);
    backFrom.current = side;
    setHeld(index);
    if (letGo) resume.current = window.setTimeout(() => setHeld(null), letGo);
  };
  const release = () => {
    window.clearTimeout(resume.current);
    resume.current = window.setTimeout(() => setHeld(null), RESUME);
  };
  /** A mouse or pen hovers, a finger taps, a keyboard focuses: each holds the pair. */
  const touch = (index: number, side: "chip" | "row") => ({
    tabIndex: 0,
    onPointerEnter: (event: ReactPointerEvent) => {
      if (event.pointerType !== "touch") hold(index, side);
    },
    onPointerLeave: (event: ReactPointerEvent) => {
      if (event.pointerType !== "touch") release();
    },
    onPointerDown: (event: ReactPointerEvent) => {
      if (event.pointerType === "touch") hold(index, side, TAP_HOLD);
    },
    onFocus: (event: { currentTarget: HTMLElement }) => {
      let keyboard = false;
      try {
        keyboard = event.currentTarget.matches(":focus-visible");
      } catch {
        keyboard = false;
      }
      if (keyboard) hold(index, side);
    },
    onBlur: () => {
      if (held !== null) release();
    },
  });

  // Rows in: under reduced motion the whole side at once; otherwise as the chips land.
  const rowsIn = mode === "today" ? 0 : calm ? copy.tools.length : landed;
  const lit = held !== null ? held : running ? view.lit : null;
  const named = held !== null ? held : running ? view.named : null;
  const landedNow =
    held !== null ? view.lit === held && view.landed : running ? view.landed : false;
  const pair = (index: number) => {
    const tool = copy.tools[index]!;
    return `${tool.label} ${copy.link.become} ${tool.lands}`;
  };

  return (
    <section className="ls ls-ba" aria-labelledby="ba-title">
      <div className="landing-inner ls-stack">
        <h2 id="ba-title" className="ls-h2" {...reveal()}>
          {copy.title}
        </h2>

        <div
          ref={root}
          className="ba-compare"
          data-live={onScreen && tabOn ? "true" : "false"}
          data-phone={phone ? "true" : undefined}
          data-mode={phone ? mode : undefined}
        >
          {phone && (
            <div className="ba-switch hd-segmented" role="group" aria-label={copy.switchLabel}>
              {(["today", "after"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={mode === key}
                  onClick={() => flipTo(key, true)}
                >
                  {copy[key].tag}
                </button>
              ))}
            </div>
          )}
          <figure className="ba-col ba-col--today" {...reveal(1)}>
            <div className="ba-panel ba-panel--today">
              <span className="ba-tag">{copy.today.tag}</span>
              <ul className="ba-pile" aria-label={copy.today.label}>
                {copy.tools.map((tool, index) => {
                  const Icon = toolIcons[tool.icon];
                  const at = scatter[index] ?? scatter[0]!;
                  return (
                    <li
                      key={tool.label}
                      className="ba-piece"
                      style={{
                        ...step("i", index),
                        ...step("x", at.x),
                        ...step("y", at.y),
                        ...step("r", at.r),
                      }}
                    >
                      <span className="ba-drift">
                        <span
                          className="ba-chip"
                          role="group"
                          aria-label={pair(index)}
                          data-ba-chip={index}
                          data-lit={lit === index ? "true" : undefined}
                          {...touch(index, "chip")}
                        >
                          <Icon className="ba-chip-icon" aria-hidden />
                          {tool.label}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <figcaption className="ba-caption">
              <span className="ba-caption-text">{copy.today.caption}</span>
            </figcaption>
          </figure>

          <div className="ba-link" aria-hidden="true" {...reveal(1)}>
            <ArrowRight className="ba-link-icon" />
            <p className="ba-link-line">
              <span className="ba-say" data-on={named === null ? "true" : undefined}>
                {copy.link.rest}
              </span>
              {copy.tools.map((tool, index) => (
                <span
                  key={tool.label}
                  className="ba-say"
                  data-on={named === index ? "true" : undefined}
                >
                  {tool.label}
                  <ArrowRight className="ba-say-icon" aria-hidden />
                  {tool.lands}
                </span>
              ))}
            </p>
          </div>

          <figure className="ba-col ba-col--after" {...reveal(2)}>
            <div className="ba-panel ba-panel--after">
              <span className="ba-tag ba-tag--after">{copy.after.tag}</span>
              <div className="ba-card-head">
                <span className="ba-card-title">
                  {copy.after.address}
                  <span className="ba-card-detail"> · {copy.after.detail}</span>
                </span>
                <span className="ba-badge">
                  <Check className="ba-badge-icon" aria-hidden />
                  {copy.after.ok}
                </span>
              </div>
              <ul className="ba-rows" aria-label={copy.after.label}>
                {copy.tools.map((tool, index) => {
                  const Icon = toolIcons[tool.icon];
                  return (
                    <li
                      key={tool.label}
                      className="ba-row"
                      style={step("i", index)}
                      aria-label={pair(index)}
                      data-ba-row={index}
                      data-lit={lit === index ? "true" : undefined}
                      data-landed={lit === index && landedNow ? "true" : undefined}
                      data-in={phone && index < rowsIn ? "true" : undefined}
                      {...touch(index, "row")}
                    >
                      <span className="ba-flash" aria-hidden="true" />
                      <span className="ba-row-icon" aria-hidden="true">
                        <Icon className="ba-row-glyph" />
                      </span>
                      <span className="ba-row-label">{tool.lands}</span>
                      <span className="ba-ok" aria-hidden="true">
                        <Check className="ba-ok-icon" aria-hidden />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <figcaption className="ba-caption">
              <span className="ba-caption-text">{copy.after.caption}</span>
            </figcaption>
          </figure>

          <span ref={dot} className="ba-dot" aria-hidden="true" />
        </div>

        <ul className="ba-points">
          {copy.points.map((point, index) => {
            const Icon = pointIcons[point.icon];
            return (
              <li key={point.title} className="ba-point" {...reveal(index + 3)}>
                <span className="ba-point-icon" aria-hidden="true">
                  <Icon className="ba-point-glyph" />
                </span>
                <h3 className="ba-point-title">{point.title}</h3>
                <p className="ba-point-text">{point.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
