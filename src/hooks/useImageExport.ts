import { useCallback } from "react";
import { useDiagramBounds } from "./useDiagramBounds";
import { toBlob, toPng } from "html-to-image";

export function useImageExport() {
  const getBounds = useDiagramBounds();

  // Renders the whole diagram, not just the visible viewport.
  const getExportTarget = useCallback(() => {
    const bounds = getBounds();
    if (!bounds) return null;
    const element = document.querySelector<HTMLElement>(
      ".react-flow__viewport",
    );
    if (!element) return null;

    const padding = 40;
    const options = {
      backgroundColor: getComputedStyle(element).getPropertyValue(
        "--color-canvas",
      ),
      width: bounds.width + padding * 2,
      height: bounds.height + padding * 2,
      pixelRatio: 2,
      style: {
        transform: `translate(${-bounds.x + padding}px, ${-bounds.y + padding}px) scale(1)`,
      },
    };
    return { element, options };
  }, [getBounds]);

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
