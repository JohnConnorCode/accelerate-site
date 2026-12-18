"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  ArrowRight,
  Check,
  ClipboardList,
  Globe,
  Mail,
  MessageSquare,
  Phone,
  Receipt,
  Sparkles,
  TrendingUp,
  UserPlus,
  Wallet,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/ui/LogoMark";
import {
  heroFlow,
  type FlowEvent,
  type FlowOutcome,
  type FlowSource,
  type FlowStat,
} from "@/content/home-draft";
import "./hero-flow.css";

type Glyph = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

/* The map's own coordinates; the chips and the hub are placed over it in percentages. */
const W = 600;
const H = 360;
const HUB = { x: 300, y: 196 };
const SOURCE_X = 70;
const OUTCOME_X = 516;

const sourceIcons: Record<FlowSource, Glyph> = {
  web: Globe,
  text: MessageSquare,
  email: Mail,
  call: Phone,
  books: Receipt,
};
const outcomeIcons: Record<FlowOutcome, Glyph> = {
  win: UserPlus,
  work: ClipboardList,
  paid: Wallet,
  grow: TrendingUp,
};

const EVERY = 2000; // on its own, a new piece of work every two seconds
const LEG = 620; // a pulse's trip along one path
const ASK = 3600; // an approval waits this long for the visitor, then approves itself
const HOLD = 6000; // after the visitor does something, the automatic play waits this long
const FEED = 5;

const sourceY = (index: number) => 76 + index * 62;
const outcomeY = (index: number) => 100 + index * 66;
const inPath = (index: number) => {
  const y = sourceY(index);
  return `M ${SOURCE_X} ${y} C ${SOURCE_X + 120} ${y}, ${HUB.x - 120} ${HUB.y}, ${HUB.x} ${HUB.y}`;
};
const outPath = (index: number) => {
  const y = outcomeY(index);
  return `M ${HUB.x} ${HUB.y} C ${HUB.x + 120} ${HUB.y}, ${OUTCOME_X - 120} ${y}, ${OUTCOME_X} ${y}`;
};
const pct = (value: number, of: number) => `${(value / of) * 100}%`;

function format(stat: FlowStat, value: number) {
  if (stat.money) return `$${Math.round(value).toLocaleString("en-US")}`;
  return value.toLocaleString("en-US", {
    minimumFractionDigits: stat.decimals ?? 0,
    maximumFractionDigits: stat.decimals ?? 0,
  });
}

/** A number that counts up to its new value instead of jumping. */
function Count({ stat, value }: { stat: FlowStat; value: number }) {
  const node = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const el = node.current;
    const from = shown.current;
    if (!el || from === value) return;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      const eased = 1 - (1 - t) ** 3;
      shown.current = from + (value - from) * eased;
      el.textContent = format(stat, shown.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [stat, value]);
  return (
    <span ref={node} className="hf-stat-value">
      {format(stat, value)}
    </span>
  );
}

interface FeedItem {
  key: number;
  text: string;
  tool: string;
  outcome: FlowOutcome;
  /** Rows present at first paint are already finished and do not animate. */
  settled?: boolean;
}

interface Pending {
  key: number;
  event: FlowEvent;
  since: number;
  approved: boolean;
}

interface Answer {
  key: number;
  question: string;
  answer: string;
}

/**
 * The homepage hero: the business running, and the visitor can run it too. Work comes in from the
 * channels on the left, passes through the business and lands in one of four kinds of work; a gold
 * pulse carries each piece along its wire, the counters climb and the feed lists it as done. Now
 * and then one item waits for the owner's OK. The visitor can tap a channel to send something in,
 * tap a kind of work to filter the feed, ask one of three questions, or approve; the automatic play
 * then waits so the visitor's own action is the one on screen. It pauses off screen and in a
 * background tab, and rests (fully drawn, feed filled, still interactive) under reduced motion.
 */
export function HeroFlow() {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<SVGGElement>(null);
  const visible = useRef(true);
  const cursor = useRef(0);
  const perSource = useRef<Record<string, number>>({});
  const serial = useRef(100);
  const holdUntil = useRef(0);
  const timers = useRef(new Set<number>());
  const [motion, setMotion] = useState(false);
  const [stats, setStats] = useState(() => heroFlow.stats.map((stat) => stat.start));
  const [counts, setCounts] = useState(() => heroFlow.outcomes.map((outcome) => outcome.start));
  const [feed, setFeed] = useState<FeedItem[]>(() =>
    heroFlow.seed.map((event, index) => ({
      key: index,
      text: event.text,
      tool: event.tool,
      outcome: event.outcome,
      settled: true,
    })),
  );
  const [filter, setFilter] = useState<FlowOutcome | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const pendingRef = useRef<Pending | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [typed, setTyped] = useState(0);
  const actions = useRef({
    send: (source: number) => void source,
    approve: () => {},
  });

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotion(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry?.isIntersecting ?? true;
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const pool = timers.current;
    return () => {
      pool.forEach((id) => window.clearTimeout(id));
      pool.clear();
    };
  }, []);

  // The answer types itself out; under reduced motion it appears whole.
  useEffect(() => {
    if (!answer) return;
    const total = answer.answer.length;
    if (!motion) {
      const id = window.setTimeout(() => setTyped(total), 0);
      return () => window.clearTimeout(id);
    }
    const id = window.setInterval(() => {
      setTyped((count) => {
        if (count >= total) {
          window.clearInterval(id);
          return count;
        }
        return Math.min(total, count + 3);
      });
    }, 24);
    return () => window.clearInterval(id);
  }, [answer, motion]);

  useEffect(() => {
    const later = (ms: number, fn: () => void) => {
      const id = window.setTimeout(() => {
        timers.current.delete(id);
        fn();
      }, ms);
      timers.current.add(id);
    };
    /** Replays a one-shot class on a part of the map. */
    const flash = (selector: string, name: string) => {
      if (!motion) return;
      const el = root.current?.querySelector(selector);
      if (!el) return;
      el.classList.remove(name);
      void (el as HTMLElement).getBoundingClientRect();
      el.classList.add(name);
    };
    /** Sends a gold pulse along the given paths, one after another. */
    const pulse = (paths: string[]) => {
      const group = layer.current;
      if (!motion || !group) return;
      const ns = "http://www.w3.org/2000/svg";
      const dot = document.createElementNS(ns, "g");
      const halo = document.createElementNS(ns, "circle");
      halo.setAttribute("r", "11");
      halo.setAttribute("class", "hf-pulse-halo");
      const core = document.createElementNS(ns, "circle");
      core.setAttribute("r", "4.5");
      core.setAttribute("class", "hf-pulse-core");
      dot.append(halo, core);
      group.append(dot);
      const legs = paths.map((d) => {
        const path = document.createElementNS(ns, "path");
        path.setAttribute("d", d);
        return { path, length: path.getTotalLength() };
      });
      const start = performance.now();
      const step = (time: number) => {
        const t = (time - start) / LEG;
        const index = Math.min(legs.length - 1, Math.floor(t));
        const leg = legs[index];
        if (!leg || t >= legs.length) {
          dot.remove();
          return;
        }
        const local = Math.min(1, t - index);
        const eased = local < 0.5 ? 2 * local * local : 1 - (-2 * local + 2) ** 2 / 2;
        const point = leg.path.getPointAtLength(eased * leg.length);
        dot.setAttribute("transform", `translate(${point.x} ${point.y})`);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const wait = motion ? LEG : 0;
    const addRow = (event: FlowEvent, text = event.text) =>
      setFeed((items) =>
        [{ key: serial.current++, text, tool: event.tool, outcome: event.outcome }, ...items].slice(
          0,
          16,
        ),
      );
    const land = (event: FlowEvent, outcome: number) => {
      setStats((values) => values.map((value, i) => value + (event.bump[i] ?? 0)));
      setCounts((values) => values.map((value, i) => (i === outcome ? value + 1 : value)));
      flash(`[data-outcome="${outcome}"]`, "is-hit");
    };
    const indexOf = (event: FlowEvent) => ({
      source: heroFlow.sources.findIndex((item) => item.id === event.source),
      outcome: heroFlow.outcomes.findIndex((item) => item.id === event.outcome),
    });
    const arrive = (event: FlowEvent, legs: string[], source: number) => {
      flash(`[data-source="${source}"]`, "is-hit");
      flash(`[data-in="${source}"]`, "is-lit");
      pulse(legs);
      later(wait, () => flash(".hf-hub", "is-hit"));
    };
    const play = (event: FlowEvent) => {
      const { source, outcome } = indexOf(event);
      if (event.approval) {
        if (pendingRef.current) return false;
        const item = { key: serial.current++, event, since: Date.now(), approved: false };
        pendingRef.current = item;
        setPending(item);
        arrive(event, [inPath(source)], source);
        return true;
      }
      arrive(event, [inPath(source), outPath(outcome)], source);
      later(wait, () => flash(`[data-out="${outcome}"]`, "is-lit"));
      later(wait * 2, () => land(event, outcome));
      addRow(event);
      return true;
    };
    const approve = (item: Pending) => {
      const { outcome } = indexOf(item.event);
      const done = { ...item, approved: true };
      pendingRef.current = done;
      setPending(done);
      flash(`[data-out="${outcome}"]`, "is-lit");
      pulse([outPath(outcome)]);
      later(wait, () => land(item.event, outcome));
      later(1300, () => {
        pendingRef.current = null;
        setPending(null);
        addRow(item.event, item.event.approval?.result ?? item.event.text);
      });
    };
    actions.current = {
      send: (source) => {
        const id = heroFlow.sources[source]?.id;
        const options = heroFlow.events.filter((event) => event.source === id && !event.approval);
        const turn = perSource.current[id ?? ""] ?? 0;
        perSource.current[id ?? ""] = turn + 1;
        const event = options[turn % options.length];
        if (!event) return;
        holdUntil.current = Date.now() + HOLD;
        setFilter(null);
        play(event);
      },
      approve: () => {
        const item = pendingRef.current;
        if (!item || item.approved) return;
        holdUntil.current = Date.now() + HOLD / 2;
        approve(item);
      },
    };
    if (!motion) return;
    const tick = () => {
      if (!visible.current || document.visibilityState !== "visible") return;
      const current = pendingRef.current;
      if (current && !current.approved && Date.now() - current.since > ASK) approve(current);
      if (Date.now() < holdUntil.current) return;
      for (let tries = 0; tries < 2; tries++) {
        const event = heroFlow.events[cursor.current % heroFlow.events.length];
        cursor.current += 1;
        if (event && play(event)) return;
      }
    };
    const first = window.setTimeout(tick, 900);
    const timer = window.setInterval(tick, EVERY);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [motion]);

  const ask = (index: number) => {
    const item = heroFlow.questions[index];
    if (!item) return;
    holdUntil.current = Date.now() + HOLD * 1.5;
    setTyped(0);
    setAnswer({ key: serial.current++, question: item.question, answer: item.answer });
  };

  const shown = feed.filter((item) => !filter || item.outcome === filter).slice(0, FEED);
  const filterLabel = heroFlow.outcomes.find((item) => item.id === filter)?.label;

  return (
    <div
      ref={root}
      className="hf"
      role="group"
      aria-label="An example business running in Command Center. Tap a channel to send work in, a kind of work to filter the activity, or ask a question."
      data-motion={motion ? "" : undefined}
    >
      <div className="hf-bar">
        <span className="hf-title">Command Center</span>
        <span className="hf-live" aria-hidden="true">
          <span className="hf-live-dot" />
          Live
        </span>
        <span className="hf-tag">Example business</span>
      </div>

      <dl className="hf-stats">
        {heroFlow.stats.map((stat, index) => (
          <div key={stat.label} className="hf-stat">
            <dt>{stat.label}</dt>
            <dd>
              <Count stat={stat} value={stats[index] ?? stat.start} />
            </dd>
          </div>
        ))}
      </dl>

      <div className="hf-body">
        <div className="hf-map">
          <svg
            className="hf-wires"
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {heroFlow.sources.map((source, index) => (
              <g key={source.id}>
                <path className="hf-wire" d={inPath(index)} />
                <path className="hf-wire-lit" data-in={index} d={inPath(index)} />
              </g>
            ))}
            {heroFlow.outcomes.map((outcome, index) => (
              <g key={outcome.id}>
                <path className="hf-wire" d={outPath(index)} />
                <path className="hf-wire-lit" data-out={index} d={outPath(index)} />
              </g>
            ))}
            <g ref={layer} />
          </svg>
          <span className="hf-col" style={{ left: pct(SOURCE_X, W) }} aria-hidden="true">
            Comes in · tap one
          </span>
          <span className="hf-col" style={{ left: pct(OUTCOME_X, W) }} aria-hidden="true">
            Gets done
          </span>
          {heroFlow.sources.map((source, index) => {
            const Icon = sourceIcons[source.id];
            return (
              <button
                key={source.id}
                type="button"
                className="hf-chip hf-chip--source"
                data-source={index}
                style={{ left: pct(SOURCE_X, W), top: pct(sourceY(index), H) }}
                onClick={() => actions.current.send(index)}
                aria-label={`Send something in by ${source.label}`}
              >
                <Icon className="hf-chip-icon" aria-hidden />
                <span className="hf-chip-label">{source.label}</span>
              </button>
            );
          })}
          <span
            className="hf-hub"
            style={{ left: pct(HUB.x, W), top: pct(HUB.y, H) }}
            aria-hidden="true"
          >
            <LogoMark className="hf-hub-mark" />
            <span className="hf-hub-label">Your business</span>
          </span>
          {heroFlow.outcomes.map((outcome, index) => {
            const Icon = outcomeIcons[outcome.id];
            return (
              <button
                key={outcome.id}
                type="button"
                className="hf-chip hf-chip--outcome"
                data-outcome={index}
                aria-pressed={filter === outcome.id}
                style={{ left: pct(OUTCOME_X, W), top: pct(outcomeY(index), H) }}
                onClick={() => setFilter((current) => (current === outcome.id ? null : outcome.id))}
              >
                <Icon className="hf-chip-icon" aria-hidden />
                <span className="hf-chip-label">{outcome.label}</span>
                <span className="hf-chip-count" key={counts[index]}>
                  {counts[index]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="hf-side">
          {pending ? (
            <div className="hf-ask" data-done={pending.approved ? "" : undefined} key={pending.key}>
              <div className="hf-ask-copy">
                <span className="hf-ask-badge">{pending.approved ? "Done" : "Needs your OK"}</span>
                <strong>
                  {pending.approved
                    ? pending.event.approval?.result
                    : pending.event.approval?.title}
                </strong>
                <span>{pending.event.approval?.detail}</span>
              </div>
              {pending.approved ? (
                <span className="hf-ask-done">
                  <Check aria-hidden />
                  Approved
                </span>
              ) : (
                <button
                  type="button"
                  className="hf-ask-btn"
                  onClick={() => actions.current.approve()}
                >
                  {pending.event.approval?.action}
                  <ArrowRight aria-hidden />
                </button>
              )}
            </div>
          ) : null}
          {answer ? (
            <div className="hf-answer" key={answer.key}>
              <div className="hf-answer-head">
                <Sparkles aria-hidden />
                <span>{answer.question}</span>
                <button
                  type="button"
                  className="hf-answer-close"
                  aria-label="Close the answer"
                  onClick={() => setAnswer(null)}
                >
                  <X aria-hidden />
                </button>
              </div>
              <p aria-live="polite">
                {answer.answer.slice(0, typed)}
                {typed < answer.answer.length ? (
                  <span className="hf-caret" aria-hidden="true" />
                ) : null}
              </p>
            </div>
          ) : null}
          <div className="hf-feed-head">
            <span>{filterLabel ? `Just now in ${filterLabel.toLowerCase()}` : "Just now"}</span>
            {filter ? (
              <button type="button" className="hf-feed-clear" onClick={() => setFilter(null)}>
                Show all
              </button>
            ) : null}
          </div>
          <ol className="hf-feed">
            {shown.map((item) => {
              const outcome = heroFlow.outcomes.find((o) => o.id === item.outcome);
              return (
                <li key={item.key} className="hf-row" data-settled={item.settled ? "" : undefined}>
                  <span className="hf-mark" aria-hidden="true">
                    <Check />
                  </span>
                  <span className="hf-row-main">
                    <span className="hf-row-text">{item.text}</span>
                    <span className="hf-row-sub">
                      <span className="hf-row-tool">{item.tool}</span>
                      {outcome?.label}
                    </span>
                  </span>
                </li>
              );
            })}
            {shown.length === 0 ? (
              <li className="hf-empty">Nothing here yet. It will appear as it happens.</li>
            ) : null}
          </ol>
        </div>
      </div>

      <div className="hf-askbar">
        <span className="hf-askbar-label">
          <Sparkles aria-hidden />
          Ask your business
        </span>
        <div className="hf-askbar-chips">
          {heroFlow.questions.map((item, index) => (
            <button
              key={item.question}
              type="button"
              className="hf-q"
              aria-pressed={answer?.question === item.question}
              onClick={() => ask(index)}
            >
              {item.question}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
