import { MarkerType, type Edge, type EdgeMarker } from "@xyflow/react";
import type { AppEdge, DiagramEdgeData } from "../types/diagram";
import type { Theme } from "../hooks/useTheme";

// Connections without a color of their own follow the theme. A real hex,
// not a CSS variable: image export copies edge SVGs as they are, where
// variables no longer resolve.
export const DEFAULT_EDGE_COLORS: Record<Theme, string> = {
  light: "#6b7280",
  dark: "#9ca3af",
};

export const DEFAULT_EDGE_DATA: DiagramEdgeData = {
  arrow: "forward",
  path: "elbow",
  dashed: false,
};

// Above zones (and their children), so a connection crossing a zone stays
// visible and clickable instead of sitting under the zone's fill.
export const EDGE_Z_INDEX = 1000;

// Above every edge: React Flow adds to an edge's own z-index that of its
// nodes when they sit in zones (one per level of nesting), and 1000 more
// when one of them is selected.
export const EDGE_LABEL_Z_INDEX = 3 * EDGE_Z_INDEX;

// Without a color, React Flow paints the arrowhead with the canvas's
// defaultMarkerColor, so default arrows follow the theme too. The key must
// be absent, not undefined, or it would override that default.
const marker = (color?: string): EdgeMarker => ({
  type: MarkerType.ArrowClosed,
  ...(color && { color }),
  width: 18,
  height: 18,
});

// React Flow draws arrowheads from markerStart/markerEnd, so they are
// derived from the data every time it changes and never set by hand.
export function withEdgeData(
  edge: Edge,
  patch: Partial<DiagramEdgeData> = {},
): AppEdge {
  const data: DiagramEdgeData = {
    ...DEFAULT_EDGE_DATA,
    ...(edge.data as Partial<DiagramEdgeData> | undefined),
    ...patch,
  };
  const head = marker(data.color);
  const { arrow } = data;
  return {
    ...edge,
    type: "diagram",
    zIndex: EDGE_Z_INDEX,
    data,
    markerEnd: arrow === "forward" || arrow === "both" ? head : undefined,
    markerStart: arrow === "backward" || arrow === "both" ? head : undefined,
  };
}
