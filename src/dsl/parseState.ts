import type { DiagramStyle } from "../types/diagram";
import type { Direction, DslEdge, DslError, DslLegend, DslNode } from "./types";
import { DEFAULT_STYLE } from "./style";

// What parsing has read so far, shared by the statement readers.
export type ParseState = {
  nodes: Map<string, DslNode>;
  edges: DslEdge[];
  errors: DslError[];
  // Groups opened and not yet closed, innermost last.
  groups: { name: string; line: number }[];
  title?: string;
  direction: Direction;
  // The diagram-wide connectorStyle, applied to every connection.
  connectorStyle?: string;
  style: DiagramStyle;
  legend?: DslLegend;
  // Line of the legend block being read, if one is open.
  legendLine?: number;
  // ER diagrams name connection ends as `table.column`.
  columnRefs?: boolean;
  // The line being read, for error messages.
  line: number;
};

export const createState = (): ParseState => ({
  nodes: new Map(),
  edges: [],
  errors: [],
  groups: [],
  direction: "right",
  style: { ...DEFAULT_STYLE },
  line: 0,
});

export const fail = (state: ParseState, message: string) => {
  state.errors.push({ line: state.line, message });
};
