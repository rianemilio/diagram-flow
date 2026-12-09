import type {
  AppEdge,
  AppNode,
  DiagramStyle,
  DiagramType,
  EditorMode,
} from "./diagram";
import type { LayoutMemo } from "../dsl/structure";
import { DEFAULT_STYLE } from "../dsl/style";

// Everything saved for one diagram: what the library keeps per diagram,
// what a share link carries, and what the editor persists.
export type DiagramDoc = {
  nodes: AppNode[];
  edges: AppEdge[];
  diagramType: DiagramType;
  mode: EditorMode;
  source: string;
  layoutMemo: LayoutMemo;
  style: DiagramStyle;
};

export const docOf = ({
  nodes,
  edges,
  diagramType,
  mode,
  source,
  layoutMemo,
  style,
}: DiagramDoc): DiagramDoc => ({
  nodes,
  edges,
  diagramType,
  mode,
  source,
  layoutMemo,
  style,
});

export const emptyDoc = (): DiagramDoc => ({
  nodes: [],
  edges: [],
  diagramType: "architecture",
  mode: "freeform",
  source: "",
  layoutMemo: {},
  style: DEFAULT_STYLE,
});
