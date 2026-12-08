import type { Edge, Node } from "@xyflow/react";
import { ANNOTATION_ATTR } from "../components/annotations/placement";

export type ExportSelection = { nodeIds: Set<string>; edgeIds: Set<string> };

// Marks an edge's label, which React Flow renders apart from the edge.
export const EDGE_LABEL_ATTR = "data-edge-label";

// What to export when nodes are selected: them, everything inside the
// selected zones, and the connections between those. Null exports all.
export function exportSelection(
  nodes: Node[],
  edges: Edge[],
): ExportSelection | null {
  const nodeIds = new Set(nodes.filter((n) => n.selected).map((n) => n.id));
  if (nodeIds.size === 0) return null;
  // Parents come before their children, so one pass reaches every level.
  for (const node of nodes)
    if (node.parentId && nodeIds.has(node.parentId)) nodeIds.add(node.id);
  const edgeIds = new Set(
    edges
      .filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target))
      .map((e) => e.id),
  );
  return { nodeIds, edgeIds };
}

// React Flow wraps each edge's <g> in its own <svg>, and html-to-image
// copies an <svg> whole without filtering inside it, so the decision is
// taken at the wrapper.
const edgeIdOf = (el: HTMLElement) => {
  const g = el.classList.contains("react-flow__edge")
    ? el
    : el.firstElementChild;
  return g?.classList.contains("react-flow__edge")
    ? (g.getAttribute("data-id") ?? "")
    : null;
};

// html-to-image filter. Resize handles never belong in an image; with a
// selection, it also drops what is outside it plus the title and legend,
// which describe the whole diagram.
export const keepInExport =
  (selection: ExportSelection | null) => (el: HTMLElement) => {
    if (!el.classList) return true;
    if (el.classList.contains("react-flow__resize-control")) return false;
    if (!selection) return true;
    const { nodeIds, edgeIds } = selection;
    if (el.classList.contains("react-flow__node"))
      return nodeIds.has(el.getAttribute("data-id") ?? "");
    const edgeId = edgeIdOf(el);
    if (edgeId !== null) return edgeIds.has(edgeId);
    const label = el.getAttribute(EDGE_LABEL_ATTR);
    if (label !== null) return edgeIds.has(label);
    return !el.hasAttribute(ANNOTATION_ATTR);
  };
