import type { ArrowDirection } from "../types/diagram";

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

export type DslDiagram = {
  title?: string;
  direction: Direction;
  nodes: DslNode[];
  edges: DslEdge[];
};

export type DslError = { line: number; message: string };

export type ParseResult = { diagram: DslDiagram; errors: DslError[] };
