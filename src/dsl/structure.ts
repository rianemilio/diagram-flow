import type { FlowGraph } from "./layout";

// What a re-layout depends on: which nodes exist, how they nest and what
// connects to what. Labels, icons and colors are not part of it.
export function structureKey({ nodes, edges }: FlowGraph) {
  const nodePart = nodes.map((n) => `${n.id}<${n.parentId ?? ""}`).sort();
  const edgePart = edges.map((e) => `${e.source}>${e.target}`);
  return JSON.stringify([nodePart, edgePart]);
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
    edges: next.edges.map((e) => ({ ...e, selected: selectedEdges.has(e.id) })),
  };
}
