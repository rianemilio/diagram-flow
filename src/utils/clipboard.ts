import type { Edge, Node } from "@xyflow/react";
import { sortParentsFirst } from "./nodeOrder";

export type Fragment<N extends Node, E extends Edge> = {
  nodes: N[];
  edges: E[];
};

// Selected nodes plus everything nested inside selected zones, and the
// edges whose both ends are part of it.
export function extractSelection<N extends Node, E extends Edge>(
  nodes: N[],
  edges: E[],
): Fragment<N, E> {
  const ids = new Set<string>();
  for (const node of sortParentsFirst(nodes)) {
    if (node.selected || (node.parentId && ids.has(node.parentId)))
      ids.add(node.id);
  }
  return {
    nodes: nodes.filter((n) => ids.has(n.id)),
    edges: edges.filter((e) => ids.has(e.source) && ids.has(e.target)),
  };
}

// Copies a fragment with fresh ids. Nodes whose parent is not part of the
// fragment are shifted by `offset` and keep that parent only if it still
// exists in `existingIds`.
export function cloneFragment<N extends Node, E extends Edge>(
  fragment: Fragment<N, E>,
  existingIds: Set<string>,
  newId: () => string,
  offset = 20,
): Fragment<N, E> {
  const idMap = new Map(fragment.nodes.map((n) => [n.id, newId()]));

  const nodes = sortParentsFirst(fragment.nodes).map((node) => {
    const innerParent = node.parentId && idMap.get(node.parentId);
    if (innerParent)
      return { ...node, id: idMap.get(node.id)!, parentId: innerParent };

    const keepsParent = node.parentId && existingIds.has(node.parentId);
    return {
      ...node,
      id: idMap.get(node.id)!,
      parentId: keepsParent ? node.parentId : undefined,
      position: { x: node.position.x + offset, y: node.position.y + offset },
    };
  });

  const edges = fragment.edges.map((edge) => ({
    ...edge,
    id: newId(),
    source: idMap.get(edge.source)!,
    target: idMap.get(edge.target)!,
  }));

  return { nodes, edges };
}
