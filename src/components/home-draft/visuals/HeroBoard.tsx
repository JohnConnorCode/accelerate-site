"use client";

import { ArrowUp, Sparkles } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { landing, LandingPhaseId } from "@/content/home-draft";
import { trackEvent } from "@/lib/analytics";
import { usePhone, useSwipe } from "../sections/phone";
import { BoardCanvas } from "./BoardCanvas";
import { PHASE_IDS } from "./board-layout";
import {
  DWELL_MS,
  HELD_DWELL_MS,
  TICK_MS,
  makeBoard,
} from "./board-model";
import { ICONS, Odometer } from "./board-parts";

/**
 * "Your business, running": the hero's live board. A company, two properties, Conversations and
 * the four phases on a dotted canvas, with pulses along the connectors, event cards that come and
 * go, a one-tap approval, a counter strip, a row of phase tabs that drives all of it and an "ask
 * your data" bar.
 *
 * The server renders a complete first frame (every node, connector and counter, one event card and
 * one approval). After hydration one interval feeds a pure reducer (board-model.ts) a clock, and the
 * stylesheet does the moving: transform, opacity and dashoffset only. The clock stops, and every
 * animation pauses, while the tab is hidden or the board is off screen. Under reduced motion there
 * is no clock at all: the same frame, with a working Approve, tabs and Ask bar that answer at once.
 */

type Scene = (typeof landing)["hero"]["scene"];
type DemoAction = "approve" | "ask" | "tab";

function useMediaQuery(query: string, server: boolean) {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", notify);
      return () => list.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => server,
  );
}

export function HeroBoard({ scene }: { scene: Scene }) {
  const uid = useId();
  const board = useMemo(() => makeBoard(scene), [scene]);
  const [state, dispatch] = useReducer(board.reduce, board.initial);

  const motionOk = useMediaQuery("(prefers-reduced-motion: no-preference)", true);
  const [onScreen, setOnScreen] = useState(false);
  const [pageShown, setPageShown] = useState(true);
  const [holdTabs, setHoldTabs] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const rootRef = useRef<HTMLElement>(null);
  const clock = useRef(0);
  const sentRef = useRef(new Set<DemoAction>());
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const canvasRef = useRef<HTMLDivElement>(null);
  const phone = usePhone();

  const running = motionOk && onScreen && pageShown;
  const phaseIndex = PHASE_IDS.indexOf(state.phase);

  // On screen or not, and whether the browser tab is showing: both stop the clock and the animation.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setOnScreen(true), 0);
      return () => window.clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(Boolean(entry?.isIntersecting)),
      { threshold: 0.15 },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sync = () => setPageShown(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  // The one scheduler. It only ever advances a number; the reducer decides what that means.
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      clock.current += TICK_MS;
      dispatch({ type: "tick", now: clock.current });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [running]);

  const track = useCallback((action: DemoAction, extra?: Record<string, string>) => {
    if (sentRef.current.has(action)) return;
    sentRef.current.add(action);
    trackEvent("home_demo_interact", { action, ...extra });
  }, []);

  const selectPhase = useCallback(
    (id: LandingPhaseId, focus = false) => {
      dispatch({ type: "select", phase: id, now: clock.current });
      track("tab", { tab: id });
      const label = scene.phases.find((phase) => phase.id === id)?.label ?? "";
      setAnnouncement(`${scene.announceShowing} ${label}.`);
      if (focus) tabRefs.current[PHASE_IDS.indexOf(id)]?.focus();
    },
    [scene.announceShowing, scene.phases, track],
  );

  // On a phone a swipe across the canvas moves to the next or the previous stage (the tabs are the
  // same choice as buttons).
  useSwipe(
    canvasRef,
    (direction) => {
      const count = PHASE_IDS.length;
      const target = (phaseIndex - direction + count) % count;
      selectPhase(PHASE_IDS[target] ?? "acquire");
    },
    phone,
  );

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = PHASE_IDS.length - 1;
    let target: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        target = index === last ? 0 : index + 1;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        target = index === 0 ? last : index - 1;
        break;
      case "Home":
        target = 0;
        break;
      case "End":
        target = last;
        break;
      default:
        return;
    }
    event.preventDefault();
    selectPhase(PHASE_IDS[target] ?? "acquire", true);
  };

  const onApprove = useCallback(
    (idx: number, viaKeyboard: boolean) => {
      dispatch({ type: "approve", now: clock.current, user: true, calm: !motionOk });
      track("approve");
      const example = scene.approvals[idx];
      if (example) setAnnouncement(`${example.result}. ${example.receipt}`);
      // Return keyboard focus to the selected phase after the action completes.
      if (viaKeyboard) tabRefs.current[PHASE_IDS.indexOf(state.phase)]?.focus();
    },
    [motionOk, scene.approvals, state.phase, track],
  );

  const onHold = useCallback((on: boolean) => {
    dispatch({ type: "hold", on, now: clock.current });
  }, []);

  const onHoldEvent = useCallback((on: boolean) => {
    dispatch({ type: "holdEvent", on, now: clock.current });
  }, []);

  const onAsk = () => {
    const next = scene.questions[state.ask.next];
    dispatch({ type: "ask", now: clock.current, calm: !motionOk });
    track("ask");
    if (next) setAnnouncement(`${next.question} ${next.answer}`);
  };

  const panelId = `${uid}-panel`;
  const descriptionId = `${uid}-description`;
  const tabId = (id: LandingPhaseId) => `${uid}-tab-${id}`;

  const { ask } = state;
  const question = scene.questions[ask.current];
  const typedText = ask.step === "idle" || !question ? "" : question.question.slice(0, ask.typed);
  const typing = ask.step === "typing" || ask.step === "wait";
  const dwell = state.held ? HELD_DWELL_MS : DWELL_MS;

  return (
    <section
      ref={rootRef}
      className="hb"
      aria-label={scene.label}
      aria-describedby={descriptionId}
      data-phase={state.phase}
      data-run={running ? "1" : "0"}
      data-started={state.started || undefined}
      data-hold-tabs={holdTabs || undefined}
    >
      <p id={descriptionId} className="sr-only">
        {scene.description}
      </p>

      <div className="hb-bar" aria-hidden="true">
        <span className="hb-bar-title">
          <span className="hb-bar-mark" />
          {scene.windowTitle}
        </span>
        <span className="hb-bar-tag">{scene.windowTag}</span>
      </div>

      <div className="hb-top">
        <dl className="hb-stats" data-phase={state.phase}>
          {scene.phases.map((phase) => (
            <div
              key={phase.id}
              className="hb-stat"
              data-stat={phase.id}
              data-active={phase.id === state.phase || undefined}
            >
              <dt>{phase.statLabel}</dt>
              <dd>
                <Odometer value={state.stats[phase.id]} money={scene.money[phase.id]} />
              </dd>
            </div>
          ))}
        </dl>

        <div
          className="hb-tabs"
          role="tablist"
          aria-label={scene.tabsLabel}
          style={{ "--i": phaseIndex } as CSSProperties}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setHoldTabs(true);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") setHoldTabs(false);
          }}
          onFocus={() => setHoldTabs(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHoldTabs(false);
          }}
        >
          <span className="hb-slide" aria-hidden="true">
            {motionOk && state.started ? (
              <span className="hb-progress">
                <span
                  key={state.phaseSeq}
                  className="hb-progress-fill"
                  style={{ "--dwell": `${dwell}ms` } as CSSProperties}
                  onAnimationEnd={(event) => {
                    if (event.target === event.currentTarget) {
                      dispatch({ type: "advance", now: clock.current });
                    }
                  }}
                />
              </span>
            ) : null}
          </span>
          {scene.phases.map((phase, index) => {
            const Icon = ICONS[phase.icon];
            const selected = phase.id === state.phase;
            return (
              <button
                key={phase.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={tabId(phase.id)}
                className="hb-tab"
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectPhase(phase.id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                <Icon className="hb-tab-icon" aria-hidden />
                <span className="hb-tab-num" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {phase.label}
              </button>
            );
          })}
        </div>
      </div>

      <div ref={canvasRef} id={panelId} className="hb-canvas" role="tabpanel" aria-labelledby={tabId(state.phase)}>
        <BoardCanvas
          scene={scene}
          phase={state.phase}
          phaseSeq={state.phaseSeq}
          started={state.started}
          events={state.events}
          approval={state.approval}
          flights={state.flights}
          chips={state.chips}
          hits={state.hits}
          flash={state.flash}
          onApprove={onApprove}
          onHold={onHold}
          onSelectPhase={selectPhase}
          onHoldEvent={onHoldEvent}
        />
      </div>

      <div className="hb-ask">
        <div className="hb-answer" aria-hidden="true">
          <span className="hb-bubble" data-show={ask.step === "answer" || undefined}>
            {question?.answer}
          </span>
        </div>
        <button
          type="button"
          className="hb-askbar"
          aria-label={scene.askButtonLabel}
          onClick={onAsk}
        >
          <Sparkles className="hb-ask-icon" aria-hidden />
          <span className="hb-ask-text" aria-hidden="true">
            {typedText ? (
              <span className="hb-typed">{typedText}</span>
            ) : (
              <span className="hb-placeholder">{scene.askPlaceholder}</span>
            )}
            {typing ? <span className="hb-caret" /> : null}
          </span>
          <span className="hb-ask-go" aria-hidden="true">
            <ArrowUp className="hb-ask-go-icon" aria-hidden />
          </span>
        </button>
      </div>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </section>
  );
}
