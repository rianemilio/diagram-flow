import type { Rect } from "@xyflow/react";

export type ExportScale = 1 | 2 | 3;
export type ExportSettings = { transparent: boolean; scale: ExportScale };

// Room around the diagram in the exported image.
const PADDING = 40;

// html-to-image options that render exactly `bounds` of the viewport,
// whatever the current pan and zoom.
export function imageOptions(
  bounds: Rect,
  { transparent, scale }: ExportSettings,
  background: string,
) {
  return {
    backgroundColor: transparent ? undefined : background,
    width: bounds.width + PADDING * 2,
    height: bounds.height + PADDING * 2,
    pixelRatio: scale,
    style: {
      transform: `translate(${-bounds.x + PADDING}px, ${-bounds.y + PADDING}px) scale(1)`,
    },
  };
}

// "Checkout service" -> checkout-service.png; untitled diagrams get a
// generic name.
export function exportFileName(title: string | undefined, extension: string) {
  const base =
    title
      ?.normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "diagram";
  return `${base}.${extension}`;
}
