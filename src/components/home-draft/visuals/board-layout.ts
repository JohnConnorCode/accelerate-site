import type { LandingNodeId, LandingPhaseId } from "@/content/home-draft";

/**
 * Where everything sits on the hero board. Three layouts share one scene: "landscape" (the showcase
 * board, 820px wide and up: company in the centre, a property at each upper corner, Messages at the
 * right and the four phases spread across the lower band), "tall" (the same scene, drawn for a
 * board between about 640 and 820px) and "narrow" (a phone, drawn tall: the two properties across the
 * top, Messages and the company in a column under them, the four phases in a two-by-two grid, each
 * phase joined to the company by a connector that runs down a margin, and one clear lane for the
 * event card between Messages and the grid). Coordinates are in each layout's own units; the stylesheet turns a unit into
 * `100cqw / width` so the whole scene scales with its box.
 *
 * Nodes scale with the box, but pills and cards are sized in pixels (their text is), so each layout
 * is drawn for the narrowest board it meets and only gets roomier from there. In pixels:
 *   - pills are about 104 (412 Elm St), 114 (88 Lake Ave) and 124 (Messages) wide, 30 tall;
 *     a card is at most 212 wide and 46 tall;
 *   - tall is drawn for 496px (1 unit = 0.496px); landscape for 820px (1 unit = 0.683px), where a
 *     card or pill keeps at least 16px from every node, pill, connector and canvas edge it sits near
 *     (the board's own layout test, scripts/test-hero-board-layout.ts, measures it at 820 and 1088);
 *   - narrow is drawn for 343px (1 unit = 0.953px), the narrowest phone board, where everything
 *     keeps at least 12px from everything else (the same test measures it at 343 and 398).
 * The approval card is not part of the scene: it docks under it (see .hb-dock).
 */

export type LayoutId = "landscape" | "tall" | "narrow";
export interface Point {
  x: number;
  y: number;
}
export interface NodePlace extends Point {
  /** Diameter, for the round nodes. */
  d: number;
}
/** Where a card sits: the point is its vertical centre, and `ax` says which part of the card is on
 * the point horizontally (0 its left edge, 0.5 its middle, 1 its right edge). Anchoring by an edge
 * keeps a card out of the way of its neighbours whatever width its text makes it. */
export interface Slot extends Point {
  ax: 0 | 0.5 | 1;
}

export const PHASE_IDS: readonly LandingPhaseId[] = ["acquire", "execute", "manage", "grow"];
export const NODE_IDS: readonly LandingNodeId[] = [...PHASE_IDS, "elm", "lake", "talk"];

export interface Layout {
  w: number;
  h: number;
  /** The y of the connector bus under the company, and of the elbows above it. */
  bus: number;
  roofBend: number;
  company: NodePlace;
  phase: Record<LandingPhaseId, NodePlace>;
  /** Pills; absent where the layout leaves them out. */
  pill: Partial<Record<"elm" | "lake" | "talk", Point>>;
  /** Where a card for each node pops out. At most one card is on the board at a time, so the slots
   * share bands: each is clear of every node, pill and connector. */
  slot: Record<LandingNodeId, Slot>;
}

/** The phone layout's card lane (its vertical centre) and the two edges a card hangs from. */
const NARROW_LANE = 298;
const NARROW_LEFT = 45;
const NARROW_RIGHT = 315;
/** Where the phase connectors run down the phone board: a margin each side. */
export const NARROW_MARGIN = { left: 22, right: 338 } as const;

export const LAYOUTS: Record<LayoutId, Layout> = {
  landscape: {
    w: 1200,
    h: 590,
    bus: 398,
    roofBend: 126,
    company: { x: 600, y: 250, d: 190 },
    phase: {
      acquire: { x: 150, y: 490, d: 120 },
      execute: { x: 450, y: 490, d: 120 },
      manage: { x: 750, y: 490, d: 120 },
      grow: { x: 1050, y: 490, d: 120 },
    },
    pill: {
      elm: { x: 190, y: 58 },
      lake: { x: 1010, y: 58 },
      talk: { x: 1040, y: 250 },
    },
    slot: {
      acquire: { x: 190, y: 330, ax: 0.5 },
      execute: { x: 455, y: 330, ax: 1 },
      manage: { x: 745, y: 330, ax: 0 },
      grow: { x: 1160, y: 330, ax: 1 },
      elm: { x: 310, y: 58, ax: 0 },
      lake: { x: 890, y: 58, ax: 1 },
      talk: { x: 1160, y: 330, ax: 1 },
    },
  },
  tall: {
    w: 1000,
    h: 760,
    bus: 522,
    roofBend: 146,
    company: { x: 500, y: 274, d: 210 },
    phase: {
      acquire: { x: 165, y: 632, d: 168 },
      execute: { x: 388, y: 632, d: 168 },
      manage: { x: 612, y: 632, d: 168 },
      grow: { x: 835, y: 632, d: 168 },
    },
    pill: {
      elm: { x: 140, y: 75 },
      lake: { x: 850, y: 75 },
      talk: { x: 840, y: 274 },
    },
    slot: {
      acquire: { x: 31, y: 447, ax: 0 },
      execute: { x: 468, y: 447, ax: 1 },
      manage: { x: 532, y: 447, ax: 0 },
      grow: { x: 969, y: 447, ax: 1 },
      elm: { x: 490, y: 75, ax: 0.5 },
      lake: { x: 490, y: 75, ax: 0.5 },
      talk: { x: 969, y: 447, ax: 1 },
    },
  },
  narrow: {
    w: 360,
    h: 550,
    bus: 0,
    roofBend: 76,
    company: { x: 180, y: 154, d: 104 },
    phase: {
      acquire: { x: 94, y: 386, d: 76 },
      execute: { x: 266, y: 386, d: 76 },
      manage: { x: 94, y: 486, d: 76 },
      grow: { x: 266, y: 486, d: 76 },
    },
    pill: {
      elm: { x: 96, y: 31 },
      lake: { x: 264, y: 31 },
      talk: { x: 180, y: 245 },
    },
    // One lane, a band of its own between Messages and the grid: a card hangs from the left or the
    // right of the margin connectors, or sits in the middle under Messages.
    slot: {
      acquire: { x: NARROW_LEFT, y: NARROW_LANE, ax: 0 },
      execute: { x: NARROW_RIGHT, y: NARROW_LANE, ax: 1 },
      manage: { x: NARROW_LEFT, y: NARROW_LANE, ax: 0 },
      grow: { x: NARROW_RIGHT, y: NARROW_LANE, ax: 1 },
      elm: { x: NARROW_LEFT, y: NARROW_LANE, ax: 0 },
      lake: { x: NARROW_RIGHT, y: NARROW_LANE, ax: 1 },
      talk: { x: 180, y: NARROW_LANE, ax: 0.5 },
    },
  },
};

/** A vertical-horizontal-vertical connector with rounded corners, like the board's elbows. */
function elbow(x1: number, y1: number, x2: number, y2: number, midY: number, r = 16): string {
  if (x1 === x2) return `M${x1} ${y1}V${y2}`;
  const dir = x2 > x1 ? 1 : -1;
  const startDown = midY > y1 ? 1 : -1;
  const endDown = y2 > midY ? 1 : -1;
  return [
    `M${x1} ${y1}`,
    `V${midY - startDown * r}`,
    `Q${x1} ${midY} ${x1 + dir * r} ${midY}`,
    `H${x2 - dir * r}`,
    `Q${x2} ${midY} ${x2} ${midY + endDown * r}`,
    `V${y2}`,
  ].join("");
}

/** A path through axis-aligned points with every corner rounded (as far as the runs beside it
 * allow), built only from M, V, H and Q like elbow() so the layout test can read its straight runs. */
function route(points: Point[], radius = 16): string {
  const first = points[0];
  if (!first) return "";
  const parts = [`M${first.x} ${first.y}`];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1] as Point;
    const here = points[i] as Point;
    const next = points[i + 1];
    const horizontal = prev.y === here.y;
    if (!next) {
      parts.push(horizontal ? `H${here.x}` : `V${here.y}`);
      break;
    }
    const inLen = Math.abs(here.x - prev.x) + Math.abs(here.y - prev.y);
    const outLen = Math.abs(next.x - here.x) + Math.abs(next.y - here.y);
    const r = Math.min(radius, inLen / 2, outLen / 2);
    const back = {
      x: here.x - Math.sign(here.x - prev.x) * r,
      y: here.y - Math.sign(here.y - prev.y) * r,
    };
    const forward = {
      x: here.x + Math.sign(next.x - here.x) * r,
      y: here.y + Math.sign(next.y - here.y) * r,
    };
    parts.push(horizontal ? `H${back.x}` : `V${back.y}`, `Q${here.x} ${here.y} ${forward.x} ${forward.y}`);
  }
  return parts.join("");
}

export interface Connector {
  key: string;
  /** Set for a phase connector: it glows while that phase is active. */
  phase?: LandingPhaseId;
  /** Drawn from the edge of a node into the company: the way pulses travel. */
  d: string;
  /** The same line the other way round: the way an approval flies out to its phase. */
  out?: string;
  /** Seconds one pulse takes, and when the first one leaves. */
  period: number;
  delay: number;
}

/** The phone board's connectors. The two properties drop into the company's roof as on the other
 * layouts, Messages rises straight into its base, and each phase runs out of its circle to a margin,
 * up the margin and in to the company's side, which keeps the middle of the board free for the card.
 * The two phases on a side share their margin's run up to the company. */
function narrowConnectors(): Connector[] {
  const L = LAYOUTS.narrow;
  const c = L.company;
  const roof = c.y - c.d / 2;
  const out: Connector[] = [];
  PHASE_IDS.forEach((phase, index) => {
    const p = L.phase[phase];
    const side = p.x < c.x ? -1 : 1;
    const margin = side < 0 ? NARROW_MARGIN.left : NARROW_MARGIN.right;
    const points: Point[] = [
      { x: p.x + side * (p.d / 2), y: p.y },
      { x: margin, y: p.y },
      { x: margin, y: c.y },
      { x: c.x + side * (c.d / 2), y: c.y },
    ];
    out.push({
      key: phase,
      phase,
      d: route(points),
      out: route([...points].reverse()),
      period: 5.5,
      delay: index * 1.3 + 0.4,
    });
  });
  const { elm, lake, talk } = L.pill;
  if (elm)
    out.push({ key: "elm", d: elbow(elm.x, elm.y, c.x, roof, L.roofBend), period: 5, delay: 0.8 });
  if (lake)
    out.push({ key: "lake", d: elbow(lake.x, lake.y, c.x, roof, L.roofBend), period: 6, delay: 3 });
  if (talk)
    out.push({ key: "talk", d: `M${talk.x} ${talk.y}V${c.y + c.d / 2}`, period: 5.5, delay: 4.5 });
  return out;
}

export function connectorsFor(layout: LayoutId): Connector[] {
  if (layout === "narrow") return narrowConnectors();
  const L = LAYOUTS[layout];
  const c = L.company;
  const out: Connector[] = [];
  const bus = L.bus;
  PHASE_IDS.forEach((phase, index) => {
    const p = L.phase[phase];
    const top = p.y - p.d / 2;
    const bottom = c.y + c.d / 2;
    out.push({
      key: phase,
      phase,
      d: elbow(p.x, top, c.x, bottom, bus),
      out: elbow(c.x, bottom, p.x, top, bus),
      period: 5.5,
      delay: index * 1.3 + 0.4,
    });
  });
  const elm = L.pill.elm;
  const lake = L.pill.lake;
  const talk = L.pill.talk;
  const roof = c.y - c.d / 2;
  if (elm)
    out.push({ key: "elm", d: elbow(elm.x, elm.y, c.x, roof, L.roofBend), period: 5, delay: 0.8 });
  if (lake)
    out.push({ key: "lake", d: elbow(lake.x, lake.y, c.x, roof, L.roofBend), period: 6, delay: 3 });
  if (talk)
    out.push({ key: "talk", d: `M${talk.x} ${talk.y}H${c.x + c.d / 2}`, period: 5.5, delay: 4.5 });
  return out;
}
