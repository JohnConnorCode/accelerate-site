"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Check } from "lucide-react";
import "./cc-skin.css";

export interface LiveRow {
  /** A short mono label in the left column (hidden on a phone), such as "Session" or "9:02". */
  label?: string;
  text: string;
  /** "system" fills gold when done; "person" stays a hollow mark (a person or a wait). */
  by: "system" | "person";
  /** A short tag that appears when the row is done, such as "Sent" or "2 min". */
  meta?: string;
}

export interface LiveApproval {
  title: string;
  detail: string;
  /** The button, such as "Send estimate". */
  action: string;
  /** What the row says once approved, such as "Estimate sent". */
  result: string;
}

export interface LiveScene {
  /** The tab label. Tabs show only when there is more than one scene. */
  tab: string;
  rows: LiveRow[];
  approval?: LiveApproval;
}

const STEP = 950; // one row every 950ms
const WORK = 650; // each row "works" this long before it is done
const ASK = 2800; // how long an approval waits for the visitor before it approves itself
const HOLD = 2000; // how long the finished scene rests before the next one
const TICK = 100;

interface Play {
  active: number;
  /** Milliseconds into the active scene; Infinity shows it finished. */
  elapsed: number;
  /** When the visitor pressed the approval, on the same clock; null until then. */
  approvedAt: number | null;
}

function sceneLength(scene: LiveScene, approvedAt: number | null) {
  const rowsEnd = scene.rows.length * STEP;
  if (!scene.approval) return rowsEnd + HOLD + 400;
  const doneAt = approvedAt ?? rowsEnd + ASK;
  return doneAt + HOLD;
}

/**
 * A Command Center window that runs on its own: the activity stream fills in row by row (a gold
 * mark is the system, a hollow one is a person), then one approval asks for an OK and, if the
 * visitor does not press it, approves itself, and the next tab plays. Visitors can pick a tab or
 * press the button at any time. It pauses off screen and in a background tab; under reduced
 * motion, and before script, it shows every scene finished and waits for the visitor.
 */
export function LiveWindow({
  title,
  tag,
  label,
  scenes,
  legend,
  minRows,
}: {
  title: string;
  tag?: string;
  /** What the window shows, for a screen reader. */
  label: string;
  scenes: LiveScene[];
  /** The key under the stream: what the two marks mean. */
  legend?: { system: string; person: string };
  /** Reserve this many rows of height so tabs with fewer rows do not change the window's size. */
  minRows?: number;
}) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const visible = useRef(true);
  const [{ active, elapsed, approvedAt }, setPlay] = useState<Play>({
    active: 0,
    elapsed: Number.POSITIVE_INFINITY,
    approvedAt: null,
  });
  const [motion, setMotion] = useState(false);
  const [announce, setAnnounce] = useState("");

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setMotion(!query.matches);
      setPlay((play) => ({ ...play, elapsed: query.matches ? Number.POSITIVE_INFINITY : 0 }));
    };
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
    if (!motion) return;
    const timer = window.setInterval(() => {
      if (!visible.current || document.visibilityState !== "visible") return;
      setPlay((play) => {
        const current = scenes[play.active];
        if (!current) return play;
        const next = play.elapsed + TICK;
        if (next < sceneLength(current, play.approvedAt)) return { ...play, elapsed: next };
        // The scene is over: the next tab plays from its start.
        return { active: (play.active + 1) % scenes.length, elapsed: 0, approvedAt: null };
      });
    }, TICK);
    return () => window.clearInterval(timer);
  }, [motion, scenes]);

  const scene = scenes[active];
  if (!scene) return null;
  const total = sceneLength(scene, approvedAt);
  const rowsEnd = scene.rows.length * STEP;
  const asking = Boolean(scene.approval) && elapsed >= rowsEnd;
  const approved = approvedAt !== null || (motion && elapsed >= rowsEnd + ASK);

  const pick = (index: number) => {
    setPlay({ active: index, elapsed: motion ? 0 : Number.POSITIVE_INFINITY, approvedAt: null });
    setAnnounce(`Showing ${scenes[index]?.tab ?? ""}`);
  };
  const approve = () => {
    setPlay((play) => ({ ...play, approvedAt: motion ? Math.min(play.elapsed, rowsEnd + ASK) : 0 }));
    if (scene.approval) setAnnounce(scene.approval.result);
  };

  const rowState = (index: number) => {
    const start = index * STEP;
    if (elapsed < start) return "idle";
    if (elapsed < start + WORK) return "working";
    return "done";
  };

  const tabs = scenes.length > 1;
  const panelId = `${uid}-panel`;
  const progress = motion && Number.isFinite(elapsed) ? Math.min(1, elapsed / total) : 0;

  return (
    <div ref={root} className="ccs-win" role="group" aria-label={label}>
      <div className="ccs-win-bar">
        <span className="ccs-win-title">{title}</span>
        {tag ? <span className="ccs-tag">{tag}</span> : null}
      </div>
      {tabs ? (
        <div className="ccs-win-tabs" role="tablist" aria-label={`${title} views`}>
          {scenes.map((item, index) => (
            <button
              key={item.tab}
              type="button"
              role="tab"
              id={`${uid}-tab-${index}`}
              aria-selected={index === active}
              aria-controls={panelId}
              className="ccs-win-tab"
              onClick={() => pick(index)}
            >
              <span className="ccs-num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {item.tab}
              {index === active ? (
                <span
                  className="ccs-win-timer"
                  aria-hidden="true"
                  style={
                    {
                      "--p": progress,
                      transition: progress ? `transform ${TICK}ms linear` : "none",
                    } as CSSProperties
                  }
                />
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
      <div
        id={panelId}
        role={tabs ? "tabpanel" : undefined}
        aria-labelledby={tabs ? `${uid}-tab-${active}` : undefined}
        className="ccs-win-body"
        style={minRows ? ({ "--ccs-win-min": `${minRows * 44 + 16}px` } as CSSProperties) : undefined}
      >
        {scene.rows.map((row, index) => (
          <div
            key={`${active}-${index}`}
            className="ccs-row"
            data-state={rowState(index)}
            data-by={row.by}
          >
            <span className="ccs-row-label">{row.label}</span>
            <span className="ccs-mark" aria-hidden="true" />
            <span className="ccs-row-text">{row.text}</span>
            <span className="ccs-row-meta">{row.meta}</span>
          </div>
        ))}
      </div>
      {scene.approval ? (
        <div
          className="ccs-approve"
          data-done={approved ? "" : undefined}
          data-waiting={motion && !asking ? "" : undefined}
        >
          <div className="ccs-approve-copy">
            <span className="ccs-approve-badge">
              <span className={`ccs-mark ${approved ? "ccs-mark--done" : ""}`} aria-hidden="true" />
              {approved ? "Done" : "Needs your OK"}
            </span>
            <span className="ccs-approve-title">
              {approved ? scene.approval.result : scene.approval.title}
            </span>
            <span className="ccs-approve-detail">{scene.approval.detail}</span>
          </div>
          {approved ? (
            <span className="ccs-approve-done">
              <Check width={15} height={15} aria-hidden />
              Approved
            </span>
          ) : (
            <button
              type="button"
              className="ccs-approve-btn"
              onClick={approve}
              disabled={motion && !asking}
            >
              {scene.approval.action}
              <ArrowRight aria-hidden />
            </button>
          )}
        </div>
      ) : null}
      {legend ? (
        <div className="ccs-win-foot" aria-hidden="true">
          <span>
            <span className="ccs-mark ccs-mark--done" />
            {legend.system}
          </span>
          <span>
            <span className="ccs-mark" />
            {legend.person}
          </span>
        </div>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}
