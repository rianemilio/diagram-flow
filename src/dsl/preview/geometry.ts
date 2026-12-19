import type { ArrowDirection } from "../../types/diagram";
import type { Point, Rect } from "../../utils/geometry";
import type { Shape } from "../../utils/shapes";

// A template drawn small: boxes, lines and a few labels, already placed.
export type PreviewBox = Rect & {
  kind: "zone" | "box" | "shape" | "table" | "actor" | "block";
  label: string;
  shape?: Shape;
  // A hex color, when the code gives one.
  color?: string;
  // How many columns a table has.
  rows?: number;
};

export type PreviewMark = { d: string; filled: boolean };

export type PreviewLine = {
  from: Point;
  to: Point;
  dashed: boolean;
  marks: PreviewMark[];
};

export type PreviewText = { x: number; y: number; text: string };

export type Preview = {
  viewBox: Rect;
  boxes: PreviewBox[];
  lines: PreviewLine[];
  texts: PreviewText[];
};

const center = (r: Rect): Point => ({
  x: r.x + r.width / 2,
  y: r.y + r.height / 2,
});

// Where the line from a box's center toward a point leaves the box.
export function clipToBox(box: Rect, toward: Point): Point {
  const c = center(box);
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  if (dx === 0 && dy === 0) return c;
  const scale = Math.min(
    dx === 0 ? Infinity : box.width / 2 / Math.abs(dx),
    dy === 0 ? Infinity : box.height / 2 / Math.abs(dy),
  );
  return { x: c.x + dx * scale, y: c.y + dy * scale };
}

export const centerOf = center;

export type End = "none" | "arrow" | "one" | "many";

// The two ends of a connection: arrowheads, or ER cardinality, where `>`
// is many to one and `<` one to many.
export function endsOf(arrow: ArrowDirection, er: boolean): [End, End] {
  if (er)
    return {
      forward: ["many", "one"],
      backward: ["one", "many"],
      both: ["many", "many"],
      none: ["one", "one"],
    }[arrow] as [End, End];
  return {
    forward: ["none", "arrow"],
    backward: ["arrow", "none"],
    both: ["arrow", "arrow"],
    none: ["none", "none"],
  }[arrow] as [End, End];
}

const SIZE = 9;

// The mark at `at`, for a line that arrives from `from`.
export function markOf(end: End, at: Point, from: Point): PreviewMark | null {
  if (end === "none") return null;
  const length = Math.hypot(from.x - at.x, from.y - at.y) || 1;
  // Unit vectors along the line, away from the end, and across it.
  const u = { x: (from.x - at.x) / length, y: (from.y - at.y) / length };
  const n = { x: -u.y, y: u.x };
  const p = (along: number, across: number) =>
    `${at.x + u.x * along + n.x * across} ${at.y + u.y * along + n.y * across}`;
  const half = SIZE / 2;
  if (end === "arrow")
    return {
      d: `M ${p(0, 0)} L ${p(SIZE, half)} L ${p(SIZE, -half)} Z`,
      filled: true,
    };
  if (end === "one")
    return {
      d: `M ${p(SIZE - 2, half)} L ${p(SIZE - 2, -half)}`,
      filled: false,
    };
  return {
    d: `M ${p(SIZE + 2, 0)} L ${p(0, half)} M ${p(SIZE + 2, 0)} L ${p(0, 0)} M ${p(SIZE + 2, 0)} L ${p(0, -half)}`,
    filled: false,
  };
}

const PADDING = 16;

// The smallest box around everything drawn, with a margin.
export function boundsOf(
  boxes: PreviewBox[],
  lines: PreviewLine[],
  texts: PreviewText[],
): Rect {
  const xs = [
    ...boxes.flatMap((b) => [b.x, b.x + b.width]),
    ...lines.flatMap((l) => [l.from.x, l.to.x]),
    ...texts.map((t) => t.x),
  ];
  const ys = [
    ...boxes.flatMap((b) => [b.y, b.y + b.height]),
    ...lines.flatMap((l) => [l.from.y, l.to.y]),
    ...texts.map((t) => t.y),
  ];
  const minX = Math.min(...xs, 0);
  const minY = Math.min(...ys, 0);
  return {
    x: minX - PADDING,
    y: minY - PADDING,
    width: Math.max(...xs, 1) - minX + PADDING * 2,
    height: Math.max(...ys, 1) - minY + PADDING * 2,
  };
}
