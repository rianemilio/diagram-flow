import type { Node, Edge } from "@xyflow/react";
import type { Shape } from "../utils/shapes";

export type ZoneNodeData = {
  label: string;
  color: string;
};

export type ServiceNodeData = {
  label: string;
  icon: string;
};

// A flowchart step: a label inside a shape, without an icon.
export type ShapeNodeData = {
  label: string;
  shape: Shape;
  color?: string;
};

// One row of an ER table. Eraser writes it `id string pk`.
export type TableColumn = {
  name: string;
  type?: string;
  key?: "pk" | "fk";
};

// An ER table: a name over its columns.
export type TableNodeData = {
  label: string;
  color?: string;
  columns: TableColumn[];
};

export type ZoneNodeType = Node<ZoneNodeData, "zone">;
export type ServiceNodeType = Node<ServiceNodeData, "service">;
export type ShapeNodeType = Node<ShapeNodeData, "shape">;

export type TableNodeType = Node<TableNodeData, "table">;

export type AppNode =
  ZoneNodeType | ServiceNodeType | ShapeNodeType | TableNodeType;

export type DragPayload =
  | { nodeType: "zone"; label: string; color: string }
  | { nodeType: "service"; label: string; icon: string }
  | { nodeType: "shape"; label: string; shape: Shape };

// Mirrors Eraser's connection syntax: > < <> - and -- for dashed lines.
export type ArrowDirection = "forward" | "backward" | "both" | "none";
export type EdgePath = "elbow" | "straight" | "arc";

export type DiagramEdgeData = {
  arrow: ArrowDirection;
  path: EdgePath;
  dashed: boolean;
  label?: string;
  color?: string;
  // The columns an ER relationship joins, written `table.column` in code.
  sourceColumn?: string;
  targetColumn?: string;
  // How far an elbow path first runs out of its node, set by the code
  // layout so connections going back clear the nodes beside them.
  offset?: number;
  // Where an elbow path turns, set by dragging its middle segment: 0 at
  // the source, 1 at the target. Unset turns halfway.
  bend?: number;
};

export type AppEdge = Edge<DiagramEdgeData, "diagram">;

// What kind of diagram this is; it sets defaults and the palette.
export type DiagramType = "architecture" | "flowchart" | "sequence" | "er";

// Freeform: the canvas is the source of truth. Code: the diagram code is,
// and the canvas only adds placement on top of the automatic layout.
export type EditorMode = "freeform" | "code";

// Eraser's diagram-wide styling statements.
export type ColorMode = "pastel" | "bold" | "outline";
export type StyleMode = "shadow" | "plain" | "watercolor";
export type Typeface = "clean" | "mono" | "rough";
export type DiagramStyle = {
  colorMode: ColorMode;
  styleMode: StyleMode;
  typeface: Typeface;
};
