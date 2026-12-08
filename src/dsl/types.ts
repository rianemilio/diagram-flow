import type { ArrowDirection, DiagramStyle } from "../types/diagram";
import type { ConnectionStyle } from "./arrows";

export type Direction = "right" | "down" | "left" | "up";

export type DslProps = Record<string, string>;

export type DslNode = {
  name: string;
  props: DslProps;
  isGroup: boolean;
  parent?: string;
  // Created by a connection before (or without) being declared.
  implicit: boolean;
};

export type DslEdge = {
  from: string;
  to: string;
  arrow: ArrowDirection;
  dashed: boolean;
  label?: string;
  props: DslProps;
};

export const LEGEND_POSITIONS = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
  "top",
  "bottom",
  "left",
  "right",
] as const;
export type LegendPosition = (typeof LEGEND_POSITIONS)[number];

export type LegendShape = "rectangle" | "oval" | "diamond";

// A sample next to its label; it is not tied to any element.
export type LegendItem = {
  label: string;
  color?: string;
  icon?: string;
  shape?: LegendShape;
  connection?: ConnectionStyle;
};

export type DslLegend = { position: LegendPosition; items: LegendItem[] };

export type DslDiagram = {
  title?: string;
  legend?: DslLegend;
  style: DiagramStyle;
  direction: Direction;
  nodes: DslNode[];
  edges: DslEdge[];
};

export type DslError = { line: number; message: string };

export type ParseResult = { diagram: DslDiagram; errors: DslError[] };
