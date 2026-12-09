import type { Point, Rect } from "../utils/geometry";
import type { Direction } from "./types";
import type { EdgeObstacles } from "./obstacles";

// Connections leave and enter nodes along the flow direction.
const HANDLES: Record<Direction, [string, string]> = {
  right: ["right", "left"],
  down: ["bottom", "top"],
  left: ["left", "right"],
  up: ["top", "bottom"],
};

const centerOf = (r: Rect): Point => ({
  x: r.x + r.width / 2,
  y: r.y + r.height / 2,
});

const AXIS: Record<Direction, ["x" | "y", 1 | -1]> = {
  right: ["x", 1],
  down: ["y", 1],
  left: ["x", -1],
  up: ["y", -1],
};

// The side a connection going against the flow loops around, until
// loopAround picks the clearer one.
const BACK_SIDE: Record<Direction, string> = {
  right: "bottom",
  left: "bottom",
  down: "right",
  up: "right",
};
const SIDE_GAP = 24;

// Which side a connection going back loops around, and how far past its
// ends it must run to clear every node beside it: the side that needs the
// shorter detour.
export function loopAround(
  direction: Direction,
  from: Rect,
  to: Rect,
  others: Rect[],
) {
  const [axis] = AXIS[direction];
  const [cross, size, length, sides] =
    axis === "y"
      ? (["x", "width", "height", ["right", "left"]] as const)
      : (["y", "height", "width", ["bottom", "top"]] as const);
  const lo = Math.min(from[axis], to[axis]);
  const hi = Math.max(from[axis] + from[length], to[axis] + to[length]);
  const beside = others.filter((r) => r[axis] < hi && r[axis] + r[length] > lo);
  const ends = [from, to];
  const farEnd = Math.max(...ends.map((r) => r[cross] + r[size]));
  const nearEnd = Math.min(...ends.map((r) => r[cross]));
  const far = Math.max(farEnd, ...beside.map((r) => r[cross] + r[size]));
  const near = Math.min(nearEnd, ...beside.map((r) => r[cross]));
  const farOffset = far - farEnd + SIDE_GAP;
  const nearOffset = nearEnd - near + SIDE_GAP;
  return nearOffset < farOffset
    ? { side: sides[1], offset: nearOffset }
    : { side: sides[0], offset: farOffset };
}

const span = (p: Point, q: Point): Rect => ({
  x: Math.min(p.x, q.x),
  y: Math.min(p.y, q.y),
  width: Math.abs(p.x - q.x),
  height: Math.abs(p.y - q.y),
});

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

// A connection going back can often run straight back across the gap
// between its nodes: out of the source's back, through the middle of the
// gap, into the target's front. Looping around a side instead runs along
// the source's whole rank, through its neighbours, when the two nodes sit
// in different columns. Only taken when nothing stands in the way.
export function backPathIsClear(
  direction: Direction,
  from: Rect,
  to: Rect,
  others: Rect[],
) {
  const [axis, sign] = AXIS[direction];
  const [cross, length] =
    axis === "y" ? (["x", "height"] as const) : (["y", "width"] as const);
  const start = sign > 0 ? from[axis] : from[axis] + from[length];
  const end = sign > 0 ? to[axis] + to[length] : to[axis];
  // The elbow needs room to leave one node and enter the other.
  if ((start - end) * sign <= 2 * SIDE_GAP) return false;
  const mid = (start + end) / 2;
  const [a, b] = [centerOf(from)[cross], centerOf(to)[cross]];
  const at = (along: number, across: number): Point =>
    axis === "y" ? { x: across, y: along } : { x: along, y: across };
  const legs = [
    span(at(start, a), at(mid, a)),
    span(at(mid, a), at(mid, b)),
    span(at(mid, b), at(end, b)),
  ];
  return !others.some(
    (r) => r !== from && r !== to && legs.some((leg) => overlaps(leg, r)),
  );
}

// Connections leave along the flow. One going back loops around a side
// instead of cutting through the nodes between; one within a rank joins
// the sides that face each other.
export function handlesFor(
  direction: Direction,
  from: Point,
  to: Point,
): [string, string] {
  const [axis, sign] = AXIS[direction];
  const ahead = (to[axis] - from[axis]) * sign;
  if (ahead > 1) return HANDLES[direction];
  if (ahead < -1) return [BACK_SIDE[direction], BACK_SIDE[direction]];
  if (axis === "y")
    return to.x >= from.x ? ["right", "left"] : ["left", "right"];
  return to.y >= from.y ? ["bottom", "top"] : ["top", "bottom"];
}

// The handles a connection uses, and how far it loops when it goes back.
// A pair connected both ways keeps the loop, or the way back would run
// over the way there.
export function routeOf(
  direction: Direction,
  from: Rect,
  to: Rect,
  { blocking, exits }: EdgeObstacles,
  paired: boolean,
): [string, string, { offset: number }?] {
  const handles = handlesFor(direction, centerOf(from), centerOf(to));
  if (handles[0] !== handles[1]) return handles;
  if (!paired && backPathIsClear(direction, from, to, blocking)) {
    const [front, back] = HANDLES[direction];
    return [back, front];
  }
  const loop = loopAround(direction, from, to, [...blocking, ...exits]);
  return [loop.side, loop.side, loop];
}
