import type { Rect } from "@xyflow/react";
import type { LegendPosition } from "../../dsl/types";

// Marks what image export must include besides the nodes.
export const ANNOTATION_ATTR = "data-annotation";

// Space between the diagram and its title or legend.
export const GAP = 32;
// Height kept free above the diagram for the title.
export const TITLE_ROOM = 40;

// Where a legend sits around the diagram: an anchor point on the diagram's
// bounds, then a shift by the legend's own size so it stays outside them.
export function legendTransform(
  position: LegendPosition,
  b: Rect,
  hasTitle: boolean,
) {
  const left = b.x - GAP;
  const right = b.x + b.width + GAP;
  const bottom = b.y + b.height;
  const midX = b.x + b.width / 2;
  const midY = b.y + b.height / 2;
  const top = b.y - GAP - (hasTitle ? TITLE_ROOM : 0);
  const anchors: Record<LegendPosition, [number, number, string, string]> = {
    "top-right": [right, b.y, "0%", "0%"],
    "bottom-right": [right, bottom, "0%", "-100%"],
    "top-left": [left, b.y, "-100%", "0%"],
    "bottom-left": [left, bottom, "-100%", "-100%"],
    right: [right, midY, "0%", "-50%"],
    left: [left, midY, "-100%", "-50%"],
    top: [midX, top, "-50%", "-100%"],
    bottom: [midX, bottom + GAP, "-50%", "0%"],
  };
  const [x, y, dx, dy] = anchors[position];
  return `translate(${x}px, ${y}px) translate(${dx}, ${dy})`;
}
