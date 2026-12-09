import type { ELK, ElkNode } from "elkjs/lib/elk-api";
import type { AppEdge, AppNode, EdgePath } from "../types/diagram";
import { withEdgeData } from "../utils/edgeStyle";
import { iconFromCode } from "../utils/genericIcons";
import { sortParentsFirst } from "../utils/nodeOrder";
import { colorToHex } from "./colors";
import { buildElkGraph, labelOf, nodeId, shapeOf } from "./elkGraph";
import type { Direction, DslDiagram } from "./types";

export type FlowGraph = { nodes: AppNode[]; edges: AppEdge[] };

// elkjs is large, so it is only fetched once code mode is used.
let elk: Promise<ELK> | undefined;
const loadElk = () =>
  (elk ??= import("elkjs/lib/elk.bundled.js").then(
    ({ default: Elk }) => new Elk(),
  ));

// Connections leave and enter nodes along the flow direction.
const HANDLES: Record<Direction, [string, string]> = {
  right: ["right", "left"],
  down: ["bottom", "top"],
  left: ["left", "right"],
  up: ["top", "bottom"],
};

const DEFAULT_ZONE_COLOR = "blue";
const PATHS = new Set<EdgePath>(["elbow", "straight", "arc"]);

type Point = { x: number; y: number };
type Rect = Point & { width: number; height: number };

const centerOf = (r: Rect): Point => ({
  x: r.x + r.width / 2,
  y: r.y + r.height / 2,
});

// ELK positions children relative to their parent; rects are absolute.
function positionsById(root: ElkNode) {
  const boxes = new Map<string, ElkNode>();
  const rects = new Map<string, Rect>();
  const visit = (node: ElkNode, offset: Point) => {
    const x = offset.x + (node.x ?? 0);
    const y = offset.y + (node.y ?? 0);
    boxes.set(node.id, node);
    rects.set(node.id, {
      x,
      y,
      width: node.width ?? 0,
      height: node.height ?? 0,
    });
    node.children?.forEach((child) => visit(child, { x, y }));
  };
  root.children?.forEach((child) => visit(child, { x: 0, y: 0 }));
  return { boxes, rects };
}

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
function routeOf(
  direction: Direction,
  from: Rect,
  to: Rect,
  leaves: Rect[],
  paired: boolean,
): [string, string, { offset: number }?] {
  const handles = handlesFor(direction, centerOf(from), centerOf(to));
  if (handles[0] !== handles[1]) return handles;
  if (!paired && backPathIsClear(direction, from, to, leaves)) {
    const [front, back] = HANDLES[direction];
    return [back, front];
  }
  const loop = loopAround(direction, from, to, leaves);
  return [loop.side, loop.side, loop];
}

export function toFlow(diagram: DslDiagram, laidOut: ElkNode): FlowGraph {
  const { boxes, rects } = positionsById(laidOut);
  const nodes = diagram.nodes.map((n): AppNode => {
    const box = boxes.get(nodeId(n.name));
    const base = {
      id: nodeId(n.name),
      position: { x: box?.x ?? 0, y: box?.y ?? 0 },
      parentId: n.parent ? nodeId(n.parent) : undefined,
      // The code decides the nesting: dragging a node to the edge of its
      // group grows the group instead of moving the node out.
      expandParent: n.parent ? true : undefined,
    };
    const shape = shapeOf(n);
    if (!n.isGroup && shape)
      return {
        ...base,
        type: "shape",
        data: {
          label: labelOf(n),
          shape,
          color: n.props.color ? colorToHex(n.props.color) : undefined,
        },
      };
    if (!n.isGroup)
      return {
        ...base,
        type: "service",
        data: { label: labelOf(n), icon: iconFromCode(n.props.icon ?? "") },
      };
    return {
      ...base,
      type: "zone",
      style: { width: box?.width ?? 300, height: box?.height ?? 200 },
      data: {
        label: labelOf(n),
        color: colorToHex(n.props.color ?? DEFAULT_ZONE_COLOR),
      },
    };
  });

  const empty = { x: 0, y: 0, width: 0, height: 0 };
  const leaves = diagram.nodes
    .filter((n) => !n.isGroup)
    .flatMap((n) => rects.get(nodeId(n.name)) ?? []);
  const edges = diagram.edges.map((e, i) => {
    const path = e.props.connectorStyle as EdgePath | undefined;
    const from = rects.get(nodeId(e.from)) ?? empty;
    const to = rects.get(nodeId(e.to)) ?? empty;
    const paired = diagram.edges.some(
      (o) => o.from === e.to && o.to === e.from,
    );
    const [sourceHandle, targetHandle, loop] = routeOf(
      diagram.direction,
      from,
      to,
      leaves,
      paired,
    );
    return withEdgeData(
      {
        id: `dsl:e${i}`,
        source: nodeId(e.from),
        target: nodeId(e.to),
        sourceHandle,
        targetHandle,
      },
      {
        arrow: e.arrow,
        dashed: e.dashed,
        label: e.label,
        color: e.props.color ? colorToHex(e.props.color) : undefined,
        path: path && PATHS.has(path) ? path : "elbow",
        offset: loop?.offset,
      },
    );
  });

  return { nodes: sortParentsFirst(nodes), edges };
}

export async function layoutDiagram(diagram: DslDiagram): Promise<FlowGraph> {
  const laidOut = await (await loadElk()).layout(buildElkGraph(diagram));
  return toFlow(diagram, laidOut);
}
