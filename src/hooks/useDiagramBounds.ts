import { useCallback } from "react";
import { useReactFlow, type Rect } from "@xyflow/react";
import { ANNOTATION_ATTR } from "../components/annotations/placement";

// The area the diagram covers: its nodes plus the title and legend, which
// are drawn outside them. Null for an empty canvas.
export function useDiagramBounds() {
  const { getNodes, getNodesBounds, screenToFlowPosition } = useReactFlow();

  return useCallback((): Rect | null => {
    const nodes = getNodes();
    if (nodes.length === 0) return null;
    // The instance version resolves child positions through their parents.
    const bounds = getNodesBounds(nodes);
    let { x: left, y: top } = bounds;
    let right = left + bounds.width;
    let bottom = top + bounds.height;
    const toFlow = (x: number, y: number) =>
      screenToFlowPosition({ x, y }, { snapToGrid: false });
    for (const el of document.querySelectorAll(`[${ANNOTATION_ATTR}]`)) {
      const box = el.getBoundingClientRect();
      const start = toFlow(box.left, box.top);
      const end = toFlow(box.right, box.bottom);
      left = Math.min(left, start.x);
      top = Math.min(top, start.y);
      right = Math.max(right, end.x);
      bottom = Math.max(bottom, end.y);
    }
    return { x: left, y: top, width: right - left, height: bottom - top };
  }, [getNodes, getNodesBounds, screenToFlowPosition]);
}
