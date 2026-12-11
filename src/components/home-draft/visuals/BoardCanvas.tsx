import { ArrowRight, CalendarDays, Check, Mail, MessageCircle } from "lucide-react";
import { LogoMark } from "@/components/ui/LogoMark";
import { memo, useCallback, useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import type { landing, LandingPhaseId } from "@/content/home-draft";
import {
  connectorsFor,
  LAYOUTS,
  PHASE_IDS,
  type LayoutId,
  type NodePlace,
  type Point,
  type Slot,
} from "./board-layout";
import {
  FIRST_APPROVAL_ID,
  FIRST_EVENT_ID,
  type BoardState,
  type Flight,
  type LiveApproval,
  type LiveEvent,
} from "./board-model";
import { ICONS, PHASE_HINTS } from "./board-parts";

type Scene = (typeof landing)["hero"]["scene"];

const vars = (values: Record<string, string | number>) => values as CSSProperties;

/** The layouts' coordinates as custom properties (--t* tall, --l* landscape, --n* phone): the
 * stylesheet picks one by the board's width. */
type Places<T> = { [id in LayoutId]?: T };
function placeVars(places: Places<Point>, extra?: Record<string, number>) {
  return vars({
    ...(places.tall ? { "--tx": places.tall.x, "--ty": places.tall.y } : {}),
    ...(places.landscape ? { "--lx": places.landscape.x, "--ly": places.landscape.y } : {}),
    ...(places.narrow ? { "--nx": places.narrow.x, "--ny": places.narrow.y } : {}),
    ...extra,
  });
}
const sizeVars = (places: Places<NodePlace>) =>
  ({
    "--size-tall": places.tall?.d ?? 0,
    "--size-land": places.landscape?.d ?? 0,
    "--size-narrow": places.narrow?.d ?? 0,
  }) as Record<string, number>;
/** A card's slot in every layout: where it sits and which part of the card is on that point. */
const slotVars = (slot: Record<LayoutId, Slot>) =>
  placeVars(slot, {
    "--tax": slot.tall.ax,
    "--lax": slot.landscape.ax,
    "--nax": slot.narrow.ax,
  });

/* ---------------------------------------------------------------------------------------------- */
/* Connectors                                                                                      */
/* ---------------------------------------------------------------------------------------------- */

function Connectors({
  layout,
  phase,
  phaseSeq,
  flights,
}: {
  layout: LayoutId;
  phase: LandingPhaseId;
  phaseSeq: number;
  flights: Flight[];
}) {
  const { w, h } = LAYOUTS[layout];
  const lines = connectorsFor(layout);
  return (
    <svg
      className={`hb-svg hb-svg--${layout}`}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      focusable="false"
      aria-hidden="true"
    >
      {lines.map((line, index) => {
        const active = line.phase === phase;
        const timing = vars({
          "--ld": `${index * 60}ms`,
          "--pd": `${line.delay}s`,
          "--pt": `${line.period}s`,
        });
        return (
          <g
            key={line.key}
            className="hb-conn"
            data-key={line.key}
            data-phase={line.phase}
            data-active={active || undefined}
            style={timing}
          >
            <path className="hb-line" d={line.d} pathLength={1} />
            <path className="hb-line hb-line--halo" d={line.d} pathLength={1} />
            <path className="hb-line hb-line--on" d={line.d} pathLength={1} />
            {active ? null : (
              <>
                <path className="hb-dot hb-dot--glow" d={line.d} pathLength={1} />
                <path className="hb-dot hb-dot--core" d={line.d} pathLength={1} />
              </>
            )}
            {active
              ? (
                  <g key={phaseSeq} className="hb-fast">
                    <path className="hb-dot hb-dot--glow" d={line.d} pathLength={1} />
                    <path className="hb-dot hb-dot--core" d={line.d} pathLength={1} />
                  </g>
                )
              : null}
          </g>
        );
      })}
      {flights.map((flight) => {
        const line = lines.find((candidate) => candidate.phase === flight.phase);
        if (!line?.out) return null;
        return (
          <g key={flight.id} className="hb-flight">
            <path className="hb-fly hb-fly--glow" d={line.out} pathLength={1} />
            <path className="hb-fly hb-fly--core" d={line.out} pathLength={1} />
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* Nodes                                                                                           */
/* ---------------------------------------------------------------------------------------------- */

interface NodeCounters {
  chips: BoardState["chips"];
  hits: BoardState["hits"];
  flash: BoardState["flash"];
}

function PhaseNode({
  scene,
  id,
  order,
  active,
  counters,
  onSelect,
}: {
  scene: Scene;
  id: LandingPhaseId;
  order: { wide: number; phone: number };
  active: boolean;
  counters: NodeCounters;
  onSelect: (id: LandingPhaseId) => void;
}) {
  const meta = scene.phases.find((phase) => phase.id === id);
  if (!meta) return null;
  const Icon = ICONS[meta.icon];
  const places = {
    tall: LAYOUTS.tall.phase[id],
    landscape: LAYOUTS.landscape.phase[id],
    narrow: LAYOUTS.narrow.phase[id],
  };
  return (
    <div
      className="hb-node"
      data-kind="phase"
      data-node={id}
      data-active={active || undefined}
      style={placeVars(places, { ...sizeVars(places), "--od": order.wide, "--on": order.phone })}
    >
      <button
        type="button"
        className="hb-body hb-phase"
        aria-label={`${meta.label}: ${PHASE_HINTS[id]}`}
        aria-current={active || undefined}
        onClick={() => onSelect(id)}
      >
        <span className="hb-sel" aria-hidden="true" />
        <Icon className="hb-icon" aria-hidden />
        <span className="hb-label" aria-hidden="true">
          {meta.label}
        </span>
        {active ? <span className="hb-ring" aria-hidden="true" /> : null}
        {counters.flash[id] > 0 ? (
          <span key={`flash-${counters.flash[id]}`} className="hb-flash" aria-hidden="true" />
        ) : null}
        {counters.hits[id] > 0 ? (
          <span key={`hit-${counters.hits[id]}`} className="hb-hit" aria-hidden="true" />
        ) : null}
      </button>
      <span className="hb-tip" aria-hidden="true">
        {PHASE_HINTS[id]}
      </span>
      {counters.chips[id] > 0 ? (
        <span key={`chip-${counters.chips[id]}`} className="hb-chip" aria-hidden="true">
          <Check className="hb-chip-icon" aria-hidden />
          {scene.done}
        </span>
      ) : null}
    </div>
  );
}

function PillNode({
  id,
  label,
  order,
  flash,
}: {
  id: "elm" | "lake" | "talk";
  label: string;
  order: number;
  flash: number;
}) {
  const Icon = id === "talk" ? MessageCircle : id === "elm" ? Mail : CalendarDays;
  return (
    <div
      className="hb-node"
      data-kind="pill"
      data-node={id}
      aria-hidden="true"
      style={placeVars(
        {
          tall: LAYOUTS.tall.pill[id],
          landscape: LAYOUTS.landscape.pill[id],
          narrow: LAYOUTS.narrow.pill[id],
        },
        { "--o": order },
      )}
    >
      <div className="hb-body">
        <Icon className="hb-pill-icon" aria-hidden />
        <span className="hb-pill-label">{label}</span>
        {flash > 0 ? <span key={`flash-${flash}`} className="hb-flash" /> : null}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* Cards                                                                                           */
/* ---------------------------------------------------------------------------------------------- */

function EventCard({
  scene,
  event,
  started,
  onHold,
}: {
  scene: Scene;
  event: LiveEvent;
  started: boolean;
  onHold: (on: boolean) => void;
}) {
  const item = scene.events[event.idx];
  if (!item) return null;
  const Icon = ICONS[item.icon];
  const first = event.id === FIRST_EVENT_ID;
  return (
    <div
      className="hb-card hb-event"
      data-node={item.node}
      data-life={first ? (started ? "leave" : "static") : "live"}
      style={slotVars({
        tall: LAYOUTS.tall.slot[item.node],
        landscape: LAYOUTS.landscape.slot[item.node],
        narrow: LAYOUTS.narrow.slot[item.node],
      })}
      aria-hidden="true"
      onPointerEnter={(pointer) => {
        if (pointer.pointerType === "mouse") onHold(true);
      }}
      onPointerLeave={(pointer) => {
        if (pointer.pointerType === "mouse") onHold(false);
      }}
    >
      <div className="hb-lift">
        <div className="hb-card-body">
          <span className="hb-card-icon">
            <Icon className="hb-card-glyph" aria-hidden />
          </span>
          <span className="hb-card-text">
            <span className="hb-card-title">{item.title}</span>
            <span className="hb-card-value">{item.value}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function ApprovalCard({
  scene,
  approval,
  onApprove,
  onHold,
}: {
  scene: Scene;
  approval: LiveApproval;
  onApprove: (idx: number, viaKeyboard: boolean) => void;
  onHold: (on: boolean) => void;
}) {
  const item = scene.approvals[approval.idx];
  if (!item) return null;
  const waiting = approval.status === "ask";
  return (
    <div
      className="hb-card hb-approval"
      role="group"
      aria-label={waiting ? item.title : item.result}
      data-state={approval.status}
      data-first={approval.id === FIRST_APPROVAL_ID || undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onHold(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") onHold(false);
      }}
      onFocus={() => onHold(true)}
      onBlur={() => onHold(false)}
    >
      <div className="hb-card-body hb-approval-body">
        <span className="hb-badge" data-tone={waiting ? "ask" : "done"}>
          {waiting ? scene.needsApproval : scene.resultLabel}
        </span>
        <div className="hb-approval-text">
          <span className="hb-card-title">{waiting ? item.title : item.result}</span>
          <span className="hb-card-value">{waiting ? item.value : item.receipt}</span>
        </div>
        <button
          type="button"
          className="hd-button hd-button--primary hb-approve"
          aria-disabled={!waiting || undefined}
          data-done={!waiting || undefined}
          onClick={(event) => {
            if (waiting) onApprove(approval.idx, event.detail === 0);
          }}
        >
          {waiting ? (
            <>
              {item.action}
              <ArrowRight className="hb-approve-icon" aria-hidden />
            </>
          ) : (
            <>
              <Check className="hb-approve-icon" aria-hidden />
              {scene.approved}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* The canvas                                                                                      */
/* ---------------------------------------------------------------------------------------------- */

export interface BoardCanvasProps {
  scene: Scene;
  phase: LandingPhaseId;
  phaseSeq: number;
  started: boolean;
  events: LiveEvent[];
  approval: LiveApproval | null;
  flights: Flight[];
  chips: BoardState["chips"];
  hits: BoardState["hits"];
  flash: BoardState["flash"];
  onApprove: (idx: number, viaKeyboard: boolean) => void;
  onHold: (on: boolean) => void;
  /** A phase circle was pressed: the same select as its tab. */
  onSelectPhase: (id: LandingPhaseId) => void;
  /** The pointer is over (true) or has left (false) an event card: its life stops while held. */
  onHoldEvent: (on: boolean) => void;
}

const PILL_ORDER: Record<"elm" | "lake" | "talk", number> = { elm: 1, lake: 1, talk: 1 };
/** When a phase pops in, counted outward from the company: across the lower band on the wide boards,
 * row by row on the phone's grid. */
const PHASE_ORDER: Record<LandingPhaseId, { wide: number; phone: number }> = {
  acquire: { wide: 3, phone: 2 },
  execute: { wide: 2, phone: 2 },
  manage: { wide: 2, phone: 3 },
  grow: { wide: 3, phone: 3 },
};

/** The dotted desk: connectors, nodes and event cards, all positioned in the scene's own units so
 * they scale together, with the approval card docked under them in a band of its own (so it never
 * covers anything). Everything on the scene is decoration or transient, except the approval card. */
export const BoardCanvas = memo(function BoardCanvas({
  scene,
  phase,
  phaseSeq,
  started,
  events,
  approval,
  flights,
  chips,
  hits,
  flash,
  onApprove,
  onHold,
  onSelectPhase,
  onHoldEvent,
}: BoardCanvasProps) {
  const { tall, landscape, narrow } = LAYOUTS;
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // Depth: while a mouse is over the stage the canvas content drifts a few pixels the other way.
  // The pointer only writes two numbers (-1 to 1); the stylesheet decides whether and how far it
  // moves (fine pointers, no reduced motion, transform only on a wrapper).
  const onStageMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const stage = event.currentTarget;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const box = stage.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const unit = (value: number) => Math.max(-1, Math.min(1, value)).toFixed(3);
      stage.style.setProperty("--par-x", unit(((clientX - box.left) / box.width - 0.5) * 2));
      stage.style.setProperty("--par-y", unit(((clientY - box.top) / box.height - 0.5) * 2));
    });
  }, []);
  const onStageLeave = useCallback((event: PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(frame.current);
    event.currentTarget.style.setProperty("--par-x", "0");
    event.currentTarget.style.setProperty("--par-y", "0");
  }, []);
  const counters: NodeCounters = { chips, hits, flash };
  const companyPlaces = {
    tall: tall.company,
    landscape: landscape.company,
    narrow: narrow.company,
  };
  const sceneVars = {
    "--tw": tall.w,
    "--th": tall.h,
    "--lw": landscape.w,
    "--lh": landscape.h,
    "--nw": narrow.w,
    "--nh": narrow.h,
  } as Record<string, number>;
  return (
    <div className="hb-stage" onPointerMove={onStageMove} onPointerLeave={onStageLeave}>
      <div className="hb-scene" style={vars(sceneVars)}>
        <div className="hb-decor">
          <Connectors layout="tall" phase={phase} phaseSeq={phaseSeq} flights={flights} />
          <Connectors layout="landscape" phase={phase} phaseSeq={phaseSeq} flights={flights} />
          <Connectors layout="narrow" phase={phase} phaseSeq={phaseSeq} flights={flights} />

          <div
            className="hb-node"
            data-kind="company"
            data-node="company"
            aria-hidden="true"
            style={placeVars(companyPlaces, { ...sizeVars(companyPlaces), "--o": 0 })}
          >
            <div className="hb-body">
              <LogoMark className="hb-icon--company" />
              <span className="hb-label">{scene.company}</span>
            </div>
          </div>

          {PHASE_IDS.map((id) => (
            <PhaseNode
              key={id}
              scene={scene}
              id={id}
              order={PHASE_ORDER[id]}
              active={id === phase}
              counters={counters}
              onSelect={onSelectPhase}
            />
          ))}

          {scene.properties.map((property) => (
            <PillNode
              key={property.id}
              id={property.id}
              label={property.label}
              order={PILL_ORDER[property.id]}
              flash={flash[property.id]}
            />
          ))}
          <PillNode
            id="talk"
            label={scene.conversations}
            order={PILL_ORDER.talk}
            flash={flash.talk}
          />

          {events.map((event) => (
            <EventCard
              key={event.id}
              scene={scene}
              event={event}
              started={started}
              onHold={onHoldEvent}
            />
          ))}
        </div>
      </div>

      <div className="hb-dock">
        {approval ? (
          <ApprovalCard
            key={approval.id}
            scene={scene}
            approval={approval}
            onApprove={onApprove}
            onHold={onHold}
          />
        ) : null}
      </div>
    </div>
  );
});
