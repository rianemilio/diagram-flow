import type { AppEdge, AppNode } from "../types/diagram";
import type { FlowGraph } from "./layout";

// What a re-layout depends on: which nodes exist, how they nest and what
// connects to what. Labels, icons and colors are not part of it.
export function structureKey({ nodes, edges }: FlowGraph) {
  const nodePart = nodes.map((n) => `${n.id}<${n.parentId ?? ""}`).sort();
  const edgePart = edges.map((e) => `${e.source}>${e.target}`);
  return JSON.stringify([nodePart, edgePart]);
}

// Edge ids follow their order in the code, so a dragged bend is matched
// by what the edge connects instead.
const linkOf = (e: AppEdge) => `${e.source}>${e.target}`;

function keepBends(current: AppEdge[], next: AppEdge[]): AppEdge[] {
  const bends = new Map<string, number>();
  for (const e of current)
    if (e.data?.bend !== undefined) bends.set(linkOf(e), e.data.bend);
  return next.map((e) => {
    const bend = bends.get(linkOf(e));
    return bend === undefined || !e.data
      ? e
      : { ...e, data: { ...e.data, bend } };
  });
}

// Same structure: take the new content but keep where the user placed and
// sized things, and what is selected.
export function keepPlacement(current: FlowGraph, next: FlowGraph): FlowGraph {
  const placed = new Map(current.nodes.map((n) => [n.id, n]));
  const selectedEdges = new Set(
    current.edges.filter((e) => e.selected).map((e) => e.id),
  );
  return {
    nodes: next.nodes.map((node) => {
      const old = placed.get(node.id);
      if (!old) return node;
      return {
        ...node,
        position: old.position,
        style: old.style ?? node.style,
        width: old.width,
        height: old.height,
        selected: old.selected,
      };
    }),
    edges: keepBends(current.edges, next.edges).map((e) => ({
      ...e,
      selected: selectedEdges.has(e.id),
    })),
  };
}

// Where the automatic layout put each node, kept so later layouts can
// tell which nodes the user has moved or resized since.
export type Placement = {
  parentId?: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
};
export type LayoutMemo = Record<string, Placement>;

const size = (value: unknown) =>
  typeof value === "number" ? value : undefined;

function placementOf(node: AppNode): Placement {
  return {
    parentId: node.parentId,
    x: node.position.x,
    y: node.position.y,
    width: node.width ?? size(node.style?.width),
    height: node.height ?? size(node.style?.height),
  };
}

const samePlacement = (a: Placement, b: Placement) =>
  a.parentId === b.parentId &&
  a.x === b.x &&
  a.y === b.y &&
  a.width === b.width &&
  a.height === b.height;

export function memoOf({ nodes }: FlowGraph): LayoutMemo {
  return Object.fromEntries(nodes.map((n) => [n.id, placementOf(n)]));
}

// A new structure: lay everything out again, except the nodes the user
// placed by hand, which stay put while they keep the same parent, and
// the bends the user dragged.
export function keepUserPlacement(
  current: FlowGraph,
  memo: LayoutMemo,
  next: FlowGraph,
): FlowGraph {
  const moved = new Map<string, Placement>();
  for (const node of current.nodes) {
    const auto = memo[node.id];
    const placed = placementOf(node);
    if (auto && !samePlacement(auto, placed)) moved.set(node.id, placed);
  }
  return {
    edges: keepBends(current.edges, next.edges),
    nodes: next.nodes.map((node) => {
      const placed = moved.get(node.id);
      if (!placed || placed.parentId !== node.parentId) return node;
      return {
        ...node,
        position: { x: placed.x, y: placed.y },
        ...grown(node, placed),
      };
    }),
  };
}

// A resized group never ends up smaller than its new contents need.
function grown(node: AppNode, placed: Placement) {
  if (placed.width === undefined && placed.height === undefined) return {};
  const auto = placementOf(node);
  return {
    width: undefined,
    height: undefined,
    style: {
      ...node.style,
      width: Math.max(placed.width ?? 0, auto.width ?? 0),
      height: Math.max(placed.height ?? 0, auto.height ?? 0),
    },
  };
}
