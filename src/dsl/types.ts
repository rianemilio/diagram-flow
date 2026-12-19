import type {
  ArrowDirection,
  DiagramStyle,
  TableColumn,
} from "../types/diagram";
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
  // The rows of an ER table, and the lines its block spans in the code.
  columns?: TableColumn[];
  line?: number;
  endLine?: number;
};

export type DslEdge = {
  from: string;
  to: string;
  arrow: ArrowDirection;
  dashed: boolean;
  label?: string;
  props: DslProps;
  // The columns an ER relationship joins, as in `users.team_id > teams.id`.
  fromColumn?: string;
  toColumn?: string;
  // Where an ER relationship is written, so canvas edits can rewrite it.
  line?: number;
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
