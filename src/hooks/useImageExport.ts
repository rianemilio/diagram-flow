import { useCallback } from "react";
import { useReactFlow, type Rect, type XYPosition } from "@xyflow/react";
import { ANNOTATION_ATTR } from "../components/annotations/placement";

// Grows the nodes' bounds to take in the title and legend, which are
// drawn outside them.
function withAnnotations(
  bounds: Rect,
  toFlow: (screen: XYPosition) => XYPosition,
): Rect {
  let { x: left, y: top } = bounds;
  let right = left + bounds.width;
  let bottom = top + bounds.height;
  for (const el of document.querySelectorAll(`[${ANNOTATION_ATTR}]`)) {
    const box = el.getBoundingClientRect();
    const start = toFlow({ x: box.left, y: box.top });
    const end = toFlow({ x: box.right, y: box.bottom });
    left = Math.min(left, start.x);
    top = Math.min(top, start.y);
    right = Math.max(right, end.x);
    bottom = Math.max(bottom, end.y);
  }
  return { x: left, y: top, width: right - left, height: bottom - top };
}
import { toBlob, toPng } from "html-to-image";

export function useImageExport() {
  const { getNodes, getNodesBounds, screenToFlowPosition } = useReactFlow();

  // Renders the whole diagram, not just the visible viewport.
  const getExportTarget = useCallback(() => {
    const allNodes = getNodes();
    if (allNodes.length === 0) return null;
    const element = document.querySelector<HTMLElement>(
      ".react-flow__viewport",
    );
    if (!element) return null;

    // The instance version resolves child positions through their parents.
    const bounds = withAnnotations(getNodesBounds(allNodes), (point) =>
      screenToFlowPosition(point, { snapToGrid: false }),
    );
    const padding = 40;
    const options = {
      backgroundColor: "#121212",
      width: bounds.width + padding * 2,
      height: bounds.height + padding * 2,
      pixelRatio: 2,
      style: {
        transform: `translate(${-bounds.x + padding}px, ${-bounds.y + padding}px) scale(1)`,
      },
    };
    return { element, options };
  }, [getNodes, getNodesBounds, screenToFlowPosition]);

  const handleCopy = useCallback(async () => {
    const target = getExportTarget();
    if (!target) return;
    const blob = await toBlob(target.element, target.options);
    if (blob)
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
  }, [getExportTarget]);

  const handleDownload = useCallback(async () => {
    const target = getExportTarget();
    if (!target) return;
    const a = document.createElement("a");
    a.href = await toPng(target.element, target.options);
    a.download = "diagram.png";
    a.click();
  }, [getExportTarget]);

  return { copyImage: handleCopy, downloadImage: handleDownload };
}
