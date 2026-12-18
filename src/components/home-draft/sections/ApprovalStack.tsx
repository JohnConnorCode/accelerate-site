"use client";

import { Bell, CalendarCheck, Check, FileText, Hand } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { sections, type ApprovalCard } from "@/content/home-draft-sections";
import { haptic, usePhone } from "./phone";
import { reveal, step } from "./reveal";

const icons: Record<
  ApprovalCard["icon"],
  ComponentType<{ className?: string; "aria-hidden"?: boolean }>
> = {
  bell: Bell,
  wrench: CalendarCheck,
  lease: FileText,
};

/** How long the card shows "Approved" before it slides away (long enough to read: the check lands
 * in about 200ms, so the label rests for the rest), and how long the empty stack rests before it
 * refills. */
const APPROVED_MS = 800;
const REFILL_MS = 2000;
const AUTO_DELAY_MS = 1100;

const prefersCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Section 3. Three approval cards in a stack. The top one has one Approve button; pressing it
 * checks, slides the card away and raises the next, and the counter ticks up. When the stack is
 * empty it refills after a beat. If the visitor has not touched it, it approves the first card
 * once when it scrolls into view.
 *
 * On a phone the top card is also a swipe: it follows the finger with a slight tilt, and past a
 * third of its width (or a quick flick) it flies off with a check and the next card rises; short of
 * that it springs back. The button stays as the way that needs no gesture. A small hand nudges the
 * card once, the first time the stack is on screen. */
export function ApprovalStack() {
  const copy = sections.approvals;
  const total = copy.cards.length;
  const [index, setIndex] = useState(0);
  const [approving, setApproving] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [hint, setHint] = useState(false);
  const phone = usePhone();
  const stage = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const viaKeyboard = useRef(false);
  const timers = useRef<number[]>([]);

  const later = useCallback((run: () => void, ms: number) => {
    timers.current.push(window.setTimeout(run, ms));
  }, []);

  const approve = useCallback(() => {
    if (approving || index >= total) return;
    const advance = () => {
      setIndex((current) => current + 1);
      setApproving(false);
    };
    if (prefersCalm()) {
      advance();
      setAnnounce(copy.announce(index + 1));
      return;
    }
    setApproving(true);
    setAnnounce(copy.announce(index + 1));
    later(advance, APPROVED_MS);
  }, [approving, index, total, later, copy]);

  const latest = useRef({ index, approving, total });
  useEffect(() => {
    latest.current = { index, approving, total };
  });

  // The swipe. Listeners are passive and the card has touch-action: pan-y, so a vertical scroll
  // always belongs to the page. The card is moved by transform alone, written straight to its style
  // while the finger is down (no re-render per move); the progress is --swipe, 0 to 1.
  useEffect(() => {
    const element = stage.current;
    if (!element || !phone) return;
    let card: HTMLElement | null = null;
    let id = -1;
    let x0 = 0;
    let y0 = 0;
    let t0 = 0;
    let dx = 0;
    let dragging = false;
    const reach = (el: HTMLElement) => Math.min(120, el.offsetWidth * 0.32);
    const clear = (el: HTMLElement) => {
      el.style.transition = "";
      el.style.transform = "";
      el.style.opacity = "";
      el.style.removeProperty("--swipe");
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const target = event.target as HTMLElement;
      if (target.closest("button")) return;
      const el = target.closest<HTMLElement>('.ap-card[data-pos="0"]');
      const now = latest.current;
      if (!el || now.approving || now.index >= now.total) return;
      card = el;
      id = event.pointerId;
      x0 = event.clientX;
      y0 = event.clientY;
      t0 = event.timeStamp;
      dx = 0;
      dragging = false;
    };
    const move = (event: PointerEvent) => {
      if (!card || event.pointerId !== id) return;
      const mx = event.clientX - x0;
      const my = event.clientY - y0;
      if (!dragging) {
        if (Math.abs(my) > 12 && Math.abs(my) > Math.abs(mx)) card = null;
        if (!card || Math.abs(mx) < 8) return;
        dragging = true;
        touched.current = true;
        setHint(false);
        card.setPointerCapture(id);
        card.setAttribute("data-dragging", "");
        card.style.transition = "none";
      }
      dx = Math.max(-36, mx);
      card.style.transform = `translate3d(${dx}px, 0, 0) rotate(${(dx * 0.05).toFixed(2)}deg)`;
      card.style.setProperty("--swipe", String(Math.min(1, Math.max(0, dx / reach(card)))));
    };
    const end = (event: PointerEvent, cancelled: boolean) => {
      if (!card || event.pointerId !== id) return;
      const el = card;
      card = null;
      if (!dragging) return;
      dragging = false;
      el.removeAttribute("data-dragging");
      const speed = dx / Math.max(1, event.timeStamp - t0);
      const go = !cancelled && (dx >= reach(el) || (dx > 48 && speed > 0.6));
      if (go) {
        // Off to the right with the check showing; the next card rises as the count goes up.
        el.style.transition = "transform 320ms var(--ease-rise), opacity 320ms var(--ease-rise)";
        el.style.transform = `translate3d(${Math.round(el.offsetWidth * 1.25)}px, -18px, 0) rotate(15deg)`;
        el.style.opacity = "0";
        el.style.setProperty("--swipe", "1");
        haptic(10);
        const done = latest.current.index + 1;
        setIndex((current) => current + 1);
        setAnnounce(copy.announce(done));
        later(() => clear(el), 360);
      } else {
        el.style.transition = "transform 420ms cubic-bezier(0.3, 1.5, 0.5, 1)";
        el.style.transform = "translate3d(0, 0, 0) rotate(0deg)";
        el.style.setProperty("--swipe", "0");
        later(() => clear(el), 440);
      }
    };
    const up = (event: PointerEvent) => end(event, false);
    const cancel = (event: PointerEvent) => end(event, true);
    element.addEventListener("pointerdown", down, { passive: true });
    element.addEventListener("pointermove", move, { passive: true });
    element.addEventListener("pointerup", up, { passive: true });
    element.addEventListener("pointercancel", cancel, { passive: true });
    return () => {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", cancel);
    };
  }, [phone, later, copy]);

  // The auto-demo presses the same handler as a finger does, never a synthetic click.
  const approveRef = useRef(approve);
  useEffect(() => {
    approveRef.current = approve;
  });

  // An empty stack rests, then refills from the top.
  useEffect(() => {
    if (index < total) return;
    const id = window.setTimeout(() => {
      setIndex(0);
      setAnnounce("");
    }, REFILL_MS);
    return () => window.clearTimeout(id);
  }, [index, total]);

  // Keyboard users stay on the Approve button as the next card rises under it.
  useEffect(() => {
    if (!viaKeyboard.current || index >= total) return;
    viaKeyboard.current = false;
    stage.current?.querySelector<HTMLButtonElement>('[data-pos="0"] button')?.focus({
      preventScroll: true,
    });
  }, [index, total]);

  // The one auto-demo: when the stack is mostly on screen and nobody has touched it.
  useEffect(() => {
    const element = stage.current;
    if (!element || prefersCalm() || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        if (phone) {
          // A phone gets the swipe hint instead of a demo press.
          later(() => {
            if (!touched.current) setHint(true);
          }, 700);
          return;
        }
        later(() => {
          if (touched.current) return;
          element.setAttribute("data-auto", "");
          later(() => {
            if (touched.current) {
              element.removeAttribute("data-auto");
              return;
            }
            approveRef.current();
            element.removeAttribute("data-auto");
          }, 260);
        }, AUTO_DELAY_MS);
      },
      { threshold: 0.7 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [later, phone]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const done = Math.min(index, total);
  const empty = index >= total;

  return (
    <section className="ls ls-ap" aria-labelledby="ap-title">
      <div className="landing-inner ap-layout">
        <div className="ap-copy">
          <h2 id="ap-title" className="ls-h2" {...reveal()}>
            {copy.title}
          </h2>
          <div className="ap-counter" {...reveal(2)}>
            <p className="ap-counter-number" key={done} data-bump={done > 0 ? "" : undefined}>
              {done}
            </p>
            <div className="ap-counter-text">
              <p className="ap-counter-label">{copy.counter}</p>
              <p className="ap-pips" aria-hidden="true">
                {copy.cards.map((card, position) => (
                  <span key={card.title} className="ap-pip" data-on={position < done} />
                ))}
              </p>
            </div>
          </div>
        </div>

        <div
          ref={stage}
          className="ap-stage"
          data-hint={hint ? "true" : undefined}
          role="group"
          aria-label={copy.stackLabel}
          onPointerDown={() => {
            touched.current = true;
          }}
          onKeyDown={() => {
            touched.current = true;
          }}
        >
          <div className="ap-stack" data-empty={empty} {...reveal(1)}>
            {copy.cards.map((card, position) => {
              const Icon = icons[card.icon];
              const place = position - index;
              const top = place === 0 && !empty;
              return (
                <article
                  key={card.title}
                  className="ap-card"
                  data-pos={place}
                  data-approving={top && approving}
                  style={step("depth", Math.max(place, 0))}
                  aria-hidden={top ? undefined : true}
                >
                  <span className="ap-swipe" aria-hidden="true">
                    <span className="ap-swipe-check">
                      <Check className="ap-swipe-glyph" aria-hidden />
                    </span>
                  </span>
                  <header className="ap-card-head">
                    <span className="ap-card-icon" aria-hidden="true">
                      <Icon className="ap-card-glyph" aria-hidden />
                    </span>
                    <div className="ap-card-title">
                      <h3>{card.title}</h3>
                      <p>{card.detail}</p>
                    </div>
                  </header>
                  <div className="ap-draft">
                    <p className="ap-draft-label">{copy.draftLabel}</p>
                    <p className="ap-draft-text">{card.draft}</p>
                  </div>
                  {top && (
                    <button
                      type="button"
                      className="hd-button hd-button--primary ap-approve"
                      data-done={approving}
                      aria-label={`${copy.approve}: ${card.title}`}
                      onClick={(event) => {
                        viaKeyboard.current = event.detail === 0;
                        approve();
                      }}
                    >
                      <span className="ap-approve-stack">
                        <span className="ap-approve-fill" aria-hidden="true" />
                        <span className="ap-approve-label ap-approve-label--idle">
                          {copy.approve}
                        </span>
                        <span
                          className="ap-approve-label ap-approve-label--done"
                          aria-hidden="true"
                        >
                          <Check className="ap-approve-check" aria-hidden />
                          {copy.approved}
                        </span>
                      </span>
                    </button>
                  )}
                </article>
              );
            })}
            {hint && !empty && (
              <span
                className="ap-hint"
                aria-hidden="true"
                onAnimationEnd={(event) => {
                  if (event.target === event.currentTarget) setHint(false);
                }}
              >
                <Hand className="ap-hint-glyph" aria-hidden />
              </span>
            )}
            <div className="ap-empty" aria-hidden={!empty}>
              <span className="ap-empty-check">
                <Check className="ap-empty-glyph" aria-hidden />
              </span>
              <p className="ap-empty-title">{copy.empty.title}</p>
              <p className="ap-empty-detail">{copy.empty.detail}</p>
            </div>
          </div>
          {phone && <p className="ls-sr">{copy.swipeNote}</p>}
          <p className="ls-sr" role="status" aria-live="polite">
            {announce}
          </p>
        </div>
      </div>
    </section>
  );
}
