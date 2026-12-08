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
export type AppEdge = Edge;
