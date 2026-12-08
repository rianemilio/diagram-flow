import { MarkerType, type Edge, type EdgeMarker } from "@xyflow/react";
import type { AppEdge, DiagramEdgeData } from "../types/diagram";

export const DEFAULT_EDGE_COLOR = "#9ca3af";

export const DEFAULT_EDGE_DATA: DiagramEdgeData = {
  arrow: "forward",
  path: "elbow",
  dashed: false,
};

// Above zones (and their children), so a connection crossing a zone stays
// visible and clickable instead of sitting under the zone's fill.
const EDGE_Z_INDEX = 1000;

const marker = (color: string): EdgeMarker => ({
  type: MarkerType.ArrowClosed,
  color,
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
  const head = marker(data.color ?? DEFAULT_EDGE_COLOR);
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
