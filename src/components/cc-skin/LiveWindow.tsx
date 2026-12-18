"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Check } from "lucide-react";
import "./cc-skin.css";

export interface LiveRow {
  /** A short time or label at the row's right edge, such as "9:02" or "Mon". */
  label?: string;
  text: string;
  /** "system" fills gold when done; "person" stays a ring (a person or a wait). */
  by: "system" | "person";
  /** The tool the step used, shown under the text, such as "Email" or "QuickBooks". */
  tool?: string;
  /** What came of it, shown once the row is done, such as "Sent" or "2 min". */
  meta?: string;
}

export interface LiveApproval {
  title: string;
  detail: string;
  /** The button, such as "Send estimate". */
  action: string;
  /** What the card says once approved, such as "Estimate sent". */
  result: string;
}

/** The message that started the work: shown above the stream, like the first line of a thread. */
export interface LiveMessage {
  from: string;
  /** Where it came from and when, such as "Text message · 9:02". */
  via: string;
  text: string;
}

export interface LiveScene {
  /** The tab label. Tabs show only when there is more than one scene. */
  tab: string;
  message?: LiveMessage;
  rows: LiveRow[];
  approval?: LiveApproval;
}

/** A running count in the window bar that rises each time the system finishes something. */
export interface LiveTally {
  label: string;
  start: number;
  /** Added for every finished system step and approval. */
  step: number;
  decimals?: number;
}

const LEAD = 900; // the message lands, then the work starts
const STEP = 1150; // one step every 1150ms
const WORK = 850; // each step "works" this long before it is done
const ASK = 2600; // how long an approval waits for the visitor before it approves itself
const HOLD = 2200; // how long the finished scene rests before the next one
const TICK = 100;

interface Play {
  active: number;
  /** Milliseconds into the active scene; Infinity shows it finished. */
  elapsed: number;
  /** When the visitor pressed the approval, on the same clock; null until then. */
  approvedAt: number | null;
  /** Finished system steps and approvals since the window started. */
  count: number;
  /** Scenes finished in this pass through the tabs. */
  finished: number[];
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

function rowsEndOf(scene: LiveScene) {
  return LEAD + scene.rows.length * STEP;
}

function sceneLength(scene: LiveScene, approvedAt: number | null) {
  const rowsEnd = rowsEndOf(scene);
  if (!scene.approval) return rowsEnd + HOLD;
  return (approvedAt ?? rowsEnd + ASK) + HOLD;
}

/** The moments in a scene when the system finishes something, on the scene's clock. */
function finishTimes(scene: LiveScene, approvedAt: number | null) {
  const times = scene.rows.flatMap((row, index) =>
    row.by === "system" ? [LEAD + index * STEP + WORK] : [],
  );
  if (scene.approval) times.push(approvedAt ?? rowsEndOf(scene) + ASK);
  return times;
}

/**
 * A Command Center window where the work happens on its own. A message opens each scene; the steps
 * arrive one at a time on a thread drawn down from it (a gold check is the system, a ring is a
 * person), each naming the tool it used; then one approval asks for an OK and, if the visitor does
 * not press it, approves itself. Counters in the bar rise as work finishes, finished conversations
 * collect a check, and the next tab plays. Visitors can pick a tab or press the button at any time.
 * It pauses off screen and in a background tab; under reduced motion, and before script, it shows
 * every scene finished and waits for the visitor.
 */
export function LiveWindow({
  title,
  tag,
  label,
  scenes,
  legend,
  minRows,
  tally,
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
  tally?: LiveTally[];
}) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const visible = useRef(true);
  const [{ active, elapsed, approvedAt, count, finished }, setPlay] = useState<Play>({
    active: 0,
    elapsed: Number.POSITIVE_INFINITY,
    approvedAt: null,
    count: 0,
    finished: [],
  });
  const [motion, setMotion] = useState(false);
  const [live, setLive] = useState(false);
  const [announce, setAnnounce] = useState("");

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setMotion(!query.matches);
      setLive(true);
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
        const landed = finishTimes(current, play.approvedAt).filter(
          (time) => time > play.elapsed && time <= next,
        ).length;
        if (next < sceneLength(current, play.approvedAt)) {
          return { ...play, elapsed: next, count: play.count + landed };
        }
        // The scene is over: it collects its check and the next tab plays from its start. A new
        // pass through the tabs starts with clean checks.
        const following = (play.active + 1) % scenes.length;
        return {
          active: following,
          elapsed: 0,
          approvedAt: null,
          count: play.count + landed,
          finished: following === 0 ? [] : [...play.finished, play.active],
        };
      });
    }, TICK);
    return () => window.clearInterval(timer);
  }, [motion, scenes]);

  const scene = scenes[active];
  if (!scene) return null;
  const total = sceneLength(scene, approvedAt);
  const rowsEnd = rowsEndOf(scene);
  const asking = Boolean(scene.approval) && elapsed >= rowsEnd;
  const approved = approvedAt !== null || (motion && elapsed >= rowsEnd + ASK);

  const pick = (index: number) => {
    setPlay((play) => ({
      ...play,
      active: index,
      elapsed: motion ? 0 : Number.POSITIVE_INFINITY,
      approvedAt: null,
    }));
    setAnnounce(`Showing ${scenes[index]?.tab ?? ""}`);
  };
  const approve = () => {
    setPlay((play) => ({
      ...play,
      approvedAt: motion ? Math.min(play.elapsed, rowsEnd + ASK) : 0,
      count: play.count + 1,
    }));
    if (scene.approval) setAnnounce(scene.approval.result);
  };

  const rowState = (index: number) => {
    const start = LEAD + index * STEP;
    if (elapsed < start) return "idle";
    if (elapsed < start + WORK) return "working";
    return "done";
  };
  const shown = scene.rows.filter((_, index) => rowState(index) !== "idle").length;

  const tabs = scenes.length > 1;
  // With a message on every scene and more than one scene, wide windows show the views as an inbox.
  const inbox = tabs && scenes.every((item) => item.message);
  const panelId = `${uid}-panel`;
  const progress = motion && Number.isFinite(elapsed) ? Math.min(1, elapsed / total) : 0;

  return (
    <div
      ref={root}
      className="ccs-win"
      role="group"
      aria-label={label}
      data-live={live ? "" : undefined}
      data-motion={motion ? "" : undefined}
    >
      <div className="ccs-win-bar">
        <span className="ccs-win-title">{title}</span>
        {tally?.length ? (
          <span className="ccs-win-tallies" aria-hidden="true">
            {tally.map((item) => {
              const value = (item.start + item.step * count).toLocaleString("en-US", {
                minimumFractionDigits: item.decimals ?? 0,
                maximumFractionDigits: item.decimals ?? 0,
              });
              return (
                <span key={item.label} className="ccs-tally">
                  <span key={value} className="ccs-tally-num" data-ticked={count ? "" : undefined}>
                    {value}
                  </span>
                  {item.label}
                </span>
              );
            })}
          </span>
        ) : null}
        {tag ? <span className="ccs-tag">{tag}</span> : null}
      </div>
      <div className="ccs-win-split" data-inbox={inbox ? "" : undefined}>
        {tabs ? (
          <div className="ccs-win-tabs" role="tablist" aria-label={`${title} views`}>
            {scenes.map((item, index) => {
              const status = finished.includes(index)
                ? "done"
                : index === active && motion && Number.isFinite(elapsed)
                  ? "working"
                  : undefined;
              return (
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
                  {item.message ? (
                    <span className="ccs-win-tab-avatar" aria-hidden="true">
                      {initials(item.message.from)}
                    </span>
                  ) : null}
                  <span className="ccs-win-tab-text">
                    <span className="ccs-win-tab-name">{item.tab}</span>
                    {item.message ? (
                      <span className="ccs-win-tab-preview" aria-hidden="true">
                        {item.message.from} · {item.message.text}
                      </span>
                    ) : null}
                  </span>
                  {status ? (
                    <span className="ccs-win-tab-status" data-status={status} aria-hidden="true">
                      {status === "done" ? <Check /> : null}
                    </span>
                  ) : null}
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
              );
            })}
          </div>
        ) : null}
        <div className="ccs-win-main" key={active}>
          {scene.message ? (
            <div className="ccs-msg" data-thread={shown ? "" : undefined}>
              <span className="ccs-msg-avatar" aria-hidden="true">
                {initials(scene.message.from)}
              </span>
              <div>
                <div className="ccs-msg-head">
                  <strong>{scene.message.from}</strong>
                  <span>{scene.message.via}</span>
                </div>
                <p className="ccs-msg-text">{scene.message.text}</p>
              </div>
            </div>
          ) : null}
          <div
            id={panelId}
            role={tabs ? "tabpanel" : undefined}
            aria-labelledby={tabs ? `${uid}-tab-${active}` : undefined}
            className="ccs-win-body"
            data-threaded={scene.message ? "" : undefined}
            data-joined={scene.approval && asking ? "" : undefined}
            style={
              minRows ? ({ "--ccs-win-min": `${minRows * 60}px` } as CSSProperties) : undefined
            }
          >
            {scene.rows.map((row, index) => {
              const state = rowState(index);
              if (state === "idle") return null;
              return (
                <div key={index} className="ccs-row" data-state={state} data-by={row.by}>
                  <span className="ccs-mark" aria-hidden="true">
                    <Check />
                  </span>
                  <span className="ccs-row-main">
                    <span className="ccs-row-text">{row.text}</span>
                    {row.tool || row.meta ? (
                      <span className="ccs-row-sub">
                        {row.tool ? <span className="ccs-row-tool">{row.tool}</span> : null}
                        {row.meta ? <span className="ccs-row-meta">{row.meta}</span> : null}
                      </span>
                    ) : null}
                  </span>
                  {row.label ? <span className="ccs-row-label">{row.label}</span> : null}
                </div>
              );
            })}
          </div>
          {scene.approval ? (
            <div
              className="ccs-approve"
              data-done={approved ? "" : undefined}
              data-waiting={motion && !asking ? "" : undefined}
            >
              <div className="ccs-approve-copy">
                <span className="ccs-approve-badge">
                  <span
                    className={`ccs-mark ${approved ? "ccs-mark--done" : ""}`}
                    aria-hidden="true"
                  />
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
        </div>
      </div>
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
