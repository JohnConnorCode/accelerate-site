"use client";

import {
  Bell,
  CalendarCheck,
  ClipboardList,
  Clock,
  DollarSign,
  FileText,
  ListChecks,
  Send,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ComponentType, CSSProperties } from "react";
import {
  HOW_IT_WORKS_ID,
  sections,
  type Phase,
  type PhaseKey,
  type PhaseMetric,
  type RowIcon,
} from "@/content/home-draft-sections";
import { usePhone } from "./phone";
import { reveal, step } from "./reveal";

type Glyph = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

const phaseIcons: Record<PhaseKey, Glyph> = {
  acquire: UserPlus,
  execute: ClipboardList,
  manage: DollarSign,
  grow: TrendingUp,
};

const rowIcons: Record<RowIcon, Glyph> = {
  deal: UserPlus,
  offer: Send,
  roofer: CalendarCheck,
  rehab: ListChecks,
  rent: DollarSign,
  leak: Bell,
  lease: FileText,
  value: TrendingUp,
  cash: Clock,
};

const format = (value: number) => value.toLocaleString("en-US");

/** A number that counts up to its value each time its phase comes into focus. The server HTML is
 * the finished number, and under reduced motion it never counts. */
function Count({
  value,
  prefix = "",
  suffix = "",
  run,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  run: boolean;
}) {
  const node = useRef<HTMLSpanElement>(null);
  const finished = `${prefix}${format(value)}${suffix}`;

  useEffect(() => {
    const text = node.current?.firstChild;
    if (!text) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!run || calm) {
      text.nodeValue = finished;
      return;
    }
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / 900);
      const eased = 1 - Math.pow(1 - progress, 3);
      text.nodeValue = `${prefix}${format(Math.round(value * eased))}${suffix}`;
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      text.nodeValue = finished;
    };
  }, [run, value, prefix, suffix, finished]);

  return <span ref={node}>{finished}</span>;
}

function Metric({ metric, run }: { metric: PhaseMetric; run: boolean }) {
  if (metric.kind === "spark") {
    return (
      <div className="ps-metric">
        <p className="ps-metric-label">{metric.label}</p>
        <p className="ps-metric-value">{metric.value}</p>
        <div className="ps-spark">
          <svg
            viewBox="0 0 200 56"
            preserveAspectRatio="none"
            className="ps-spark-svg"
            aria-hidden="true"
            focusable="false"
          >
            <path
              className="ps-spark-line"
              d="M4 48 L31 42 L57 45 L86 31 L115 35 L143 19 L170 23 L196 8"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="ps-spark-dot" />
          <span className="ps-spark-cover" />
        </div>
        <p className="ps-spark-axis" aria-hidden="true">
          <span>{metric.start}</span>
          <span>{metric.end}</span>
        </p>
      </div>
    );
  }
  return (
    <div className="ps-metric">
      <p className="ps-metric-label">{metric.label}</p>
      <p className="ps-metric-value">
        <Count
          value={metric.value}
          prefix={metric.prefix}
          suffix={metric.suffix}
          run={run}
        />
      </p>
      {metric.kind === "bar" && (
        <>
          <div className="ps-bar" aria-hidden="true">
            <span className="ps-bar-fill" style={{ "--fill": metric.fill } as CSSProperties} />
          </div>
          <p className="ps-metric-caption">{metric.caption}</p>
        </>
      )}
    </div>
  );
}

/** The place, the outcome rows and the number for one phase. The sticky panel and the phone's
 * inline card both draw it. */
function PhaseBody({ phase, run }: { phase: Phase; run: boolean }) {
  return (
    <>
      <div className="ps-place">
        <p className="ps-place-title">{phase.place.title}</p>
        <p className="ps-place-detail">{phase.place.detail}</p>
      </div>
      <ul className="ps-rows">
        {phase.rows.map((row, index) => {
          const Icon = rowIcons[row.icon];
          return (
            <li key={row.title} className="ps-row" style={step("i", index)}>
              <span className="ps-row-icon" aria-hidden="true">
                <Icon className="ps-row-glyph" aria-hidden />
              </span>
              <span className="ps-row-text">
                <span className="ps-row-title">{row.title}</span>
                <span className="ps-row-detail">{row.detail}</span>
              </span>
              {row.badge && <span className="ps-row-badge">{row.badge}</span>}
            </li>
          );
        })}
      </ul>
      <Metric metric={phase.metric} run={run} />
    </>
  );
}

/** Section 2. Four tall steps scroll past on the left. The step crossing the middle of the screen
 * (an IntersectionObserver band, never scroll-jacking) is the phase in focus: the sticky board on
 * the right lights its node and slides in that phase's rows. On a phone each step carries its own
 * compact card instead, and with no script every card shows. */
export function PhaseStory() {
  const copy = sections.story;
  // -1 until the first step reaches the middle of the screen: the panel arrives resting (every
  // node off) and lights Acquire at the same moment the first step's words light.
  const [active, setActive] = useState(-1);
  const steps = useRef<Array<HTMLLIElement | null>>([]);
  const phone = usePhone();

  // The step in focus is the one crossing a thin band. On a wide screen the band is the middle of
  // the screen. On a phone the pinned panel covers the top of the screen, so the band is the middle
  // of what is left under it (measured, and measured again when the screen turns or resizes).
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    let observer: IntersectionObserver | undefined;
    let frame = 0;
    const watch = () => {
      observer?.disconnect();
      let rootMargin = "-45% 0px -45% 0px";
      if (phone) {
        const view = window.innerHeight;
        const header = document.querySelector<HTMLElement>(".landing-header")?.getBoundingClientRect().height ?? 64;
        const panel = document.querySelector<HTMLElement>(".ps-sticky")?.getBoundingClientRect().height ?? 0;
        const middle = Math.round((header + panel + view) / 2);
        rootMargin = `-${Math.max(0, middle - 16)}px 0px -${Math.max(0, view - middle - 16)}px 0px`;
      }
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const index = steps.current.indexOf(entry.target as HTMLLIElement);
            if (index >= 0) setActive(index);
          }
        },
        { rootMargin, threshold: 0 },
      );
      for (const element of steps.current) if (element) observer.observe(element);
    };
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(watch);
    };
    watch();
    window.addEventListener("resize", later, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", later);
    };
  }, [phone]);

  // The panel is on screen before the first step reaches the middle, so it already shows the first
  // phase's rows (an empty card reads as broken); the four nodes still wait until that step arrives.
  const shown = Math.max(active, 0);

  return (
    <section id={HOW_IT_WORKS_ID} className="ls ls--subtle ls-story" aria-labelledby="ps-title">
      <div className="landing-inner ls-stack">
        <h2 id="ps-title" className="ls-h2" {...reveal()}>
          {copy.title}
        </h2>

        <div className="ps-layout">
          <ol className="ps-steps">
            {copy.phases.map((phase, index) => (
              <li
                key={phase.key}
                ref={(element) => {
                  steps.current[index] = element;
                }}
                className="ps-step"
                data-active={active === index}
              >
                <div className="ps-step-copy">
                  <h3 className="ps-step-name" {...reveal()}>
                    <span className="ps-step-num" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {phase.name}
                  </h3>
                  <p className="ps-outcome" {...reveal(1)}>
                    {phase.headline}
                  </p>
                </div>
                <div className="ps-inline" {...reveal(2)}>
                  <div className="ps-card">
                    <PhaseBody phase={phase} run={false} />
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <div className="ps-sticky" aria-hidden="true">
            <div className="ps-panel" {...reveal(1)}>
              <div className="ps-track">
                <span className="ps-rail">
                  <span
                    className="ps-rail-fill"
                    style={{
                      transform: `scaleX(${Math.max(active, 0) / (copy.phases.length - 1)})`,
                    }}
                  />
                </span>
                {copy.phases.map((phase, index) => {
                  const Icon = phaseIcons[phase.key];
                  return (
                    <div
                      key={phase.key}
                      className="ps-node-wrap"
                      data-active={active === index}
                      data-past={index < active}
                    >
                      <span className="ps-node">
                        <span className="ps-node-fill" />
                        <Icon className="ps-node-icon ps-node-icon--off" aria-hidden />
                        <Icon className="ps-node-icon ps-node-icon--on" aria-hidden />
                      </span>
                      <span className="ps-node-label">{phase.name}</span>
                    </div>
                  );
                })}
              </div>
              <div className="ps-panes">
                {copy.phases.map((phase, index) => (
                  <div
                    key={phase.key}
                    className="ps-pane"
                    data-active={shown === index}
                    data-pos={index < shown ? "before" : index > shown ? "after" : "now"}
                  >
                    <PhaseBody phase={phase} run={shown === index} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="ps-parts" {...reveal()}>
          <p className="ps-parts-title">{copy.parts.title}</p>
          <p className="ps-parts-line">{copy.parts.line}</p>
        </div>
      </div>
    </section>
  );
}
