import type { landing, LandingNodeId, LandingPhaseId } from "@/content/home-draft";
import { NODE_IDS, PHASE_IDS } from "./board-layout";

/**
 * The hero board's director: one pure reducer that decides what is on the board and when. A single
 * interval in the component feeds it a clock (`now`, in milliseconds of running time, so a paused
 * board does not age) and the stylesheet does all the moving. Nothing here is random: the order of
 * events and approvals comes from a seeded shuffle, so the server and the browser agree on the first
 * frame and every visit tells the same story.
 */

type Scene = (typeof landing)["hero"]["scene"];

/** The cadence, in milliseconds. The stylesheet's animation lengths match the ones marked (css). */
export const TICK_MS = 80;
/** The board is still for the entrance, then the loop begins. The entrance is a CSS timeline that
 * runs from first paint to about 2.8s (the --tl-* map in landing.css; the first card and the dock
 * arrive at 2.2s); this clock starts at hydration, so the loop never begins before the entrance
 * has finished. */
export const LOOP_BEGIN_MS = 2600;
/** How long a phase stays in focus on its own, and after the visitor touched the board. */
export const DWELL_MS = 9000;
export const HELD_DWELL_MS = 14000;
/** An event card: fades in, holds 4s, fades out (css: hb-card-life). A new card waits for the last
 * one to leave, so the cards come every 4.8 to 6s. */
export const EVENT_LIFE_MS = 4800;
const EVENT_GAP_MIN_MS = 4500;
const EVENT_GAP_SPREAD_MS = 1500;
const EVENT_RETRY_MS = 500;
/** A new decision reaches the dock every 12s and completes by itself 5s after it arrived. */
const APPROVAL_EVERY_MS = 12000;
const AUTO_MS = 5000;
const AUTO_FIRST_MS = AUTO_MS;
const AUTO_HELD_MIN_MS = 2000;
/** The result stays in the dock while a dot delivers it to the phase node. */
export const FLY_DELAY_MS = 440;
export const FLY_MS = 700;
const LAND_MS = FLY_DELAY_MS + FLY_MS;
const ASK_EVERY_MS = 14000;
const ASK_FIRST_MS = 6000;
const ASK_CHAR_MS = 75;
const ASK_WAIT_MS = 450;
const ASK_ANSWER_MS = 4000;

export interface LiveEvent {
  id: number;
  idx: number;
  born: number;
}
export interface LiveApproval {
  id: number;
  idx: number;
  status: "ask" | "sent" | "done";
  autoAt: number;
  holdLeft: number;
  sentAt: number;
}
export interface Flight {
  id: number;
  phase: LandingPhaseId;
  landAt: number;
}
export type AskStep = "idle" | "typing" | "wait" | "answer";
export interface AskState {
  next: number;
  current: number;
  step: AskStep;
  typed: number;
  stepAt: number;
  nextAt: number;
  until: number;
}

export interface BoardState {
  started: boolean;
  phase: LandingPhaseId;
  /** Changes whenever the phase is (re)started: it keys the tab's progress fill. */
  phaseSeq: number;
  /** After the visitor touches the board the phase stays longer. */
  held: boolean;
  stats: Record<LandingPhaseId, number>;
  events: LiveEvent[];
  approval: LiveApproval | null;
  flights: Flight[];
  /** Counters that restart a one-shot animation on a node when they change. */
  chips: Record<LandingPhaseId, number>;
  hits: Record<LandingPhaseId, number>;
  flash: Record<LandingNodeId, number>;
  tapped: boolean;
  /** While a visitor holds a pointer over an event card its life stops: the moment they began, or
   * null. When they let go every card's clock is moved on by the time it was held. */
  eventHoldAt: number | null;
  decks: Record<LandingPhaseId, number[]>;
  seed: number;
  nextId: number;
  nextEventAt: number;
  nextApprovalAt: number;
  ask: AskState;
}

export type BoardAction =
  | { type: "tick"; now: number }
  | { type: "select"; phase: LandingPhaseId; now: number }
  | { type: "advance"; now: number }
  | { type: "approve"; now: number; user: boolean; calm: boolean }
  | { type: "hold"; on: boolean; now: number }
  | { type: "holdEvent"; on: boolean; now: number }
  | { type: "ask"; now: number; calm: boolean };

export const FIRST_EVENT_ID = 1;
export const FIRST_APPROVAL_ID = 2;

const record = <T>(make: (id: LandingPhaseId) => T) =>
  Object.fromEntries(PHASE_IDS.map((id) => [id, make(id)])) as Record<LandingPhaseId, T>;

export function nextPhase(phase: LandingPhaseId): LandingPhaseId {
  return PHASE_IDS[(PHASE_IDS.indexOf(phase) + 1) % PHASE_IDS.length] ?? "acquire";
}

export function makeBoard(scene: Scene) {
  const eventsOf = record((phase) =>
    scene.events.flatMap((event, idx) => (event.phase === phase ? [idx] : [])),
  );
  const approvalOf = record((phase) =>
    scene.approvals.findIndex((approval) => approval.phase === phase),
  );

  const rand = (s: BoardState) => {
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
    return s.seed / 4294967296;
  };
  const shuffled = (s: BoardState, items: number[], avoid: number | undefined) => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand(s) * (i + 1));
      [out[i], out[j]] = [out[j] as number, out[i] as number];
    }
    if (out.length > 1 && out[0] === avoid) out.push(out.shift() as number);
    return out;
  };
  const draw = (s: BoardState, phase: LandingPhaseId) => {
    const deck = s.decks[phase];
    const [pick, ...rest] = deck.length ? deck : shuffled(s, eventsOf[phase], undefined);
    s.decks = { ...s.decks, [phase]: rest };
    return pick;
  };

  const seeded = (): BoardState => {
    const s = {
      started: false,
      phase: "acquire",
      phaseSeq: 0,
      held: false,
      stats: { ...scene.stats },
      events: [],
      approval: null,
      flights: [],
      chips: record(() => 0),
      hits: record(() => 0),
      flash: Object.fromEntries(NODE_IDS.map((id) => [id, 0])) as Record<LandingNodeId, number>,
      tapped: false,
      eventHoldAt: null,
      decks: record(() => [] as number[]),
      seed: 20240611,
      nextId: FIRST_EVENT_ID,
      nextEventAt: Infinity,
      nextApprovalAt: Infinity,
      ask: {
        next: 0,
        current: 0,
        step: "idle",
        typed: 0,
        stepAt: 0,
        nextAt: Infinity,
        until: 0,
      },
    } as BoardState;
    // The server starts with the same Acquire example visitors can select later.
    const firstEvent = eventsOf.acquire[0] ?? 0;
    const firstApproval = approvalOf.acquire;
    s.decks = {
      ...s.decks,
      acquire: shuffled(
        s,
        eventsOf.acquire.filter((i) => i !== firstEvent),
        undefined,
      ),
    };
    s.events = [{ id: s.nextId++, idx: firstEvent, born: 0 }];
    s.approval = {
      id: s.nextId++,
      idx: firstApproval,
      status: "ask",
      autoAt: Infinity,
      holdLeft: AUTO_FIRST_MS,
      sentAt: 0,
    };
    return s;
  };

  const bump = (s: BoardState, phase: LandingPhaseId, amount: number) => {
    if (amount) s.stats = { ...s.stats, [phase]: s.stats[phase] + amount };
  };
  const flash = (s: BoardState, node: LandingNodeId) => {
    s.flash = { ...s.flash, [node]: s.flash[node] + 1 };
  };

  const startTyping = (s: BoardState, now: number) => {
    const n = scene.questions.length;
    s.ask = {
      current: s.ask.next,
      next: (s.ask.next + 1) % n,
      step: "typing",
      typed: 0,
      stepAt: now,
      nextAt: now + ASK_EVERY_MS,
      until: 0,
    };
  };

  const focusPhase = (state: BoardState, phase: LandingPhaseId, now: number, manual: boolean) => {
    const s = { ...state, phase, phaseSeq: state.phaseSeq + 1, held: manual };
    const [first, ...rest] = eventsOf[phase];
    s.decks = { ...s.decks, [phase]: shuffled(s, rest, undefined) };
    s.events = first === undefined ? [] : [{ id: s.nextId++, idx: first, born: now }];
    s.eventHoldAt = null;
    s.nextEventAt = now + EVENT_LIFE_MS;
    // The dock keeps its decision when the phase moves on by itself: the next one arrives on its own
    // 12s rhythm. A visitor who picks a phase gets that phase's decision at once.
    if (manual) {
      s.approval = {
        id: s.nextId++,
        idx: approvalOf[phase],
        status: "ask",
        autoAt: Infinity,
        holdLeft: Infinity,
        sentAt: 0,
      };
      s.nextApprovalAt = now + APPROVAL_EVERY_MS;
    }
    flash(s, phase);
    return s;
  };

  const resolveApproval = (s: BoardState, now: number, calm: boolean) => {
    const a = s.approval;
    if (!a || a.status !== "ask") return;
    const approval = scene.approvals[a.idx];
    if (!approval) return;
    if (calm) {
      s.approval = { ...a, status: "done" };
      s.chips = { ...s.chips, [approval.phase]: s.chips[approval.phase] + 1 };
      return;
    }
    s.approval = { ...a, status: "sent", sentAt: now, autoAt: Infinity };
    s.flights = [...s.flights, { id: s.nextId++, phase: approval.phase, landAt: now + LAND_MS }];
  };

  const begin = (state: BoardState, now: number): BoardState => {
    const s = { ...state, started: true };
    s.events = s.events.map((event) => ({ ...event, born: now }));
    if (s.eventHoldAt !== null) s.eventHoldAt = now;
    if (s.approval?.id === FIRST_APPROVAL_ID)
      s.approval = { ...s.approval, autoAt: now + AUTO_FIRST_MS };
    s.nextEventAt = now + EVENT_GAP_MIN_MS;
    s.nextApprovalAt = now + APPROVAL_EVERY_MS;
    s.ask = { ...s.ask, nextAt: now + ASK_FIRST_MS };
    return s;
  };

  const tick = (state: BoardState, now: number): BoardState => {
    if (!state.started) return now < LOOP_BEGIN_MS ? state : begin(state, now);
    const s = { ...state };
    let changed = false;

    if (s.eventHoldAt === null && s.events.some((event) => now >= event.born + EVENT_LIFE_MS)) {
      s.events = s.events.filter((event) => now < event.born + EVENT_LIFE_MS);
      changed = true;
    }

    const landed = s.flights.filter((flight) => now >= flight.landAt);
    if (landed.length > 0) {
      s.flights = s.flights.filter((flight) => now < flight.landAt);
      for (const flight of landed) {
        s.hits = { ...s.hits, [flight.phase]: s.hits[flight.phase] + 1 };
        s.chips = { ...s.chips, [flight.phase]: s.chips[flight.phase] + 1 };
      }
      changed = true;
    }

    const approval = s.approval;
    if (approval?.status === "sent" && now >= approval.sentAt + LAND_MS) {
      s.approval = { ...approval, status: "done" };
      changed = true;
    } else if (approval?.status === "ask" && now >= approval.autoAt) {
      resolveApproval(s, now, false);
      changed = true;
    }

    const dock = s.approval;
    if (now >= s.nextApprovalAt && (!dock || dock.status === "done")) {
      s.approval = {
        id: s.nextId++,
        idx: approvalOf[s.phase],
        status: "ask",
        autoAt: now + AUTO_MS,
        holdLeft: AUTO_MS,
        sentAt: 0,
      };
      s.nextApprovalAt = now + APPROVAL_EVERY_MS;
      changed = true;
    }

    if (now >= s.nextEventAt && s.events.length === 0) {
      const idx = draw(s, s.phase);
      if (idx === undefined) {
        s.nextEventAt = now + EVENT_RETRY_MS;
      } else {
        const event = scene.events[idx];
        s.events = [...s.events, { id: s.nextId++, idx, born: now }];
        if (event) {
          for (const phase of PHASE_IDS) bump(s, phase, event.bumps?.[phase] ?? 0);
          flash(s, event.node);
          if (event.node !== event.phase) flash(s, event.phase);
        }
        s.nextEventAt = now + EVENT_GAP_MIN_MS + Math.floor(rand(s) * EVENT_GAP_SPREAD_MS);
      }
      changed = true;
    }

    const ask = s.ask;
    const question = scene.questions[ask.current];
    if (ask.step === "idle" && now >= ask.nextAt) {
      startTyping(s, now);
      changed = true;
    } else if (ask.step === "typing" && question && now >= ask.stepAt) {
      const typed = ask.typed + 1;
      s.ask =
        typed >= question.question.length
          ? { ...ask, typed, step: "wait", until: now + ASK_WAIT_MS }
          : { ...ask, typed, stepAt: now + ASK_CHAR_MS };
      changed = true;
    } else if (ask.step === "wait" && now >= ask.until) {
      s.ask = { ...ask, step: "answer", until: now + ASK_ANSWER_MS };
      changed = true;
    } else if (ask.step === "answer" && now >= ask.until) {
      s.ask = { ...ask, step: "idle", typed: 0 };
      changed = true;
    }

    return changed ? s : state;
  };

  const reduce = (state: BoardState, action: BoardAction): BoardState => {
    switch (action.type) {
      case "tick":
        return tick(state, action.now);

      case "advance":
        return focusPhase(state, nextPhase(state.phase), action.now, false);

      case "select":
        return focusPhase(state, action.phase, action.now, true);

      case "approve": {
        const a = state.approval;
        if (!a || a.status !== "ask") return state;
        const s = { ...state };
        if (action.user) {
          s.tapped = true;
          s.held = true;
          if (!action.calm) s.phaseSeq += 1;
        }
        resolveApproval(s, action.now, action.calm);
        return s;
      }

      case "hold": {
        const a = state.approval;
        if (!a || a.status !== "ask") return state;
        if (action.on) {
          if (a.autoAt === Infinity) return state;
          return {
            ...state,
            approval: {
              ...a,
              holdLeft: Math.max(a.autoAt - action.now, AUTO_HELD_MIN_MS),
              autoAt: Infinity,
            },
          };
        }
        if (a.autoAt !== Infinity || !state.started) return state;
        return { ...state, approval: { ...a, autoAt: action.now + a.holdLeft } };
      }

      case "holdEvent": {
        if (action.on) {
          if (state.eventHoldAt !== null || state.events.length === 0) return state;
          return { ...state, eventHoldAt: action.now };
        }
        if (state.eventHoldAt === null) return state;
        const held = Math.max(action.now - state.eventHoldAt, 0);
        return {
          ...state,
          eventHoldAt: null,
          events: state.events.map((event) => ({ ...event, born: event.born + held })),
          nextEventAt: state.nextEventAt + held,
        };
      }

      case "ask": {
        const s = { ...state };
        if (action.calm) {
          const question = scene.questions[s.ask.next];
          s.ask = {
            current: s.ask.next,
            next: (s.ask.next + 1) % scene.questions.length,
            step: "answer",
            typed: question?.question.length ?? 0,
            stepAt: 0,
            nextAt: Infinity,
            until: Infinity,
          };
          return s;
        }
        startTyping(s, action.now);
        return s;
      }
    }
  };

  return { initial: seeded(), reduce };
}
