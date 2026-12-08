import type { Node, Edge } from "@xyflow/react";

export type ZoneNodeData = {
  label: string;
  color: string;
};

export type ServiceNodeData = {
  label: string;
  icon: string;
};

export type ZoneNodeType = Node<ZoneNodeData, "zone">;
export type ServiceNodeType = Node<ServiceNodeData, "service">;

export type AppNode = ZoneNodeType | ServiceNodeType;

export type DragPayload =
  | { nodeType: "zone"; label: string; color: string }
  | { nodeType: "service"; label: string; icon: string };

// Mirrors Eraser's connection syntax: > < <> - and -- for dashed lines.
export type ArrowDirection = "forward" | "backward" | "both" | "none";
export type EdgePath = "elbow" | "straight" | "arc";

export type DiagramEdgeData = {
  arrow: ArrowDirection;
  path: EdgePath;
  dashed: boolean;
  label?: string;
  color?: string;
};

export type AppEdge = Edge<DiagramEdgeData, "diagram">;
