import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
} from "@xyflow/react";
import type {
  AppNode,
  AppEdge,
  DiagramStyle,
  DiagramType,
  EditorMode,
} from "../types/diagram";
import { sortParentsFirst } from "../utils/nodeOrder";
import * as hist from "../utils/history";
import { withEdgeData } from "../utils/edgeStyle";
import { toDsl } from "../dsl/serializer";
import type { LayoutMemo } from "../dsl/structure";
import { DEFAULT_STYLE } from "../dsl/style";

// A sequence is edited through its code, so its undo steps carry it.
type Snapshot = { nodes: AppNode[]; edges: AppEdge[]; source?: string };

type DiagramState = {
  nodes: AppNode[];
  edges: AppEdge[];
  onNodesChange: OnNodesChange<AppNode>;
  onEdgesChange: OnEdgesChange<AppEdge>;
  onConnect: OnConnect;
  addNode: (node: AppNode) => void;
  updateNodeParent: (
    id: string,
    newParentId?: string,
    newPosition?: { x: number; y: number },
  ) => void;
  setDiagram: (nodes: AppNode[], edges: AppEdge[]) => void;
  clearDiagram: () => void;
  diagramType: DiagramType;
  setDiagramType: (diagramType: DiagramType) => void;
  mode: EditorMode;
  source: string;
  setSource: (source: string) => void;
  // A canvas edit of code-drawn diagrams, as one undoable step.
  editSource: (source: string) => void;
  switchMode: (mode: EditorMode) => void;
  // Applies a diagram generated from code; a new structure makes the
  // canvas undo history meaningless, so it is dropped.
  replaceFromCode: (
    graph: Snapshot,
    resetHistory: boolean,
    layoutMemo: LayoutMemo,
  ) => void;
  // The last automatic layout, to tell user placement apart from it.
  layoutMemo: LayoutMemo;
  // In code mode it follows the code's style statements.
  style: DiagramStyle;
  setStyle: (style: DiagramStyle) => void;
  history: hist.History<Snapshot>;
  // Call right before a user action so it can be undone as one step.
  takeSnapshot: () => void;
  undo: () => void;
  redo: () => void;
};

const snapshotOf = ({
  nodes,
  edges,
  source,
  diagramType,
}: Pick<DiagramState, "nodes" | "edges" | "source" | "diagramType">) =>
  diagramType === "sequence" ? { nodes, edges, source } : { nodes, edges };

const initialNodes: AppNode[] = [];

const initialEdges: AppEdge[] = [];

export const useDiagramStore = create<DiagramState>()(
  persist(
    (set, get) => ({
      nodes: initialNodes,
      edges: initialEdges,
      onNodesChange: (changes: NodeChange<AppNode>[]) => {
        set({ nodes: applyNodeChanges(changes, get().nodes) as AppNode[] });
      },
      onEdgesChange: (changes: EdgeChange<AppEdge>[]) => {
        set({ edges: applyEdgeChanges(changes, get().edges) });
      },
      onConnect: (connection: Connection) => {
        get().takeSnapshot();
        const edge = withEdgeData({ ...connection, id: crypto.randomUUID() });
        set({ edges: addEdge(edge, get().edges) });
      },
      addNode: (node: AppNode) => {
        get().takeSnapshot();
        set({ nodes: [...get().nodes, node] });
      },

      updateNodeParent: (id, newParentId, newPosition) => {
        set((state) => ({
          nodes: sortParentsFirst(
            state.nodes.map((n) => {
              if (n.id === id) {
                return {
                  ...n,
                  parentId: newParentId,
                  position: newPosition || n.position,
                };
              }
              return n;
            }),
          ),
        }));
      },
      setDiagram: (nodes, edges) => {
        set({ nodes, edges });
      },
      clearDiagram: () => {
        get().takeSnapshot();
        set({ nodes: [], edges: [], source: "" });
      },

      diagramType: "architecture",
      setDiagramType: (diagramType) => {
        const { nodes, edges, style, mode, source } = get();
        const before = get().diagramType;
        // A sequence is drawn from its code alone: entering one carries the
        // canvas over as code, and leaving one keeps working from the code.
        if (diagramType === "sequence" && before !== "sequence")
          return set({
            diagramType,
            source:
              mode === "freeform" && nodes.length
                ? toDsl(nodes, edges, style)
                : source,
          });
        if (before === "sequence" && diagramType !== "sequence")
          return set({ diagramType, mode: "code", layoutMemo: {} });
        set({ diagramType });
      },
      mode: "freeform",
      source: "",
      setSource: (source) => set({ source }),
      editSource: (source) => {
        if (source === get().source) return;
        get().takeSnapshot();
        set({ source });
      },
      switchMode: (mode) => {
        const { nodes, edges, source, style, diagramType } = get();
        if (diagramType === "sequence") return set({ mode });
        if (mode === "code")
          return set({
            mode,
            source: nodes.length ? toDsl(nodes, edges, style) : source,
            layoutMemo: {},
          });
        // Code mode grows groups around dragged nodes; freeform re-parents.
        set({
          mode,
          nodes: nodes.map((n) => ({ ...n, expandParent: undefined })),
        });
      },
      layoutMemo: {},
      style: DEFAULT_STYLE,
      setStyle: (style) => set({ style }),
      replaceFromCode: (graph, resetHistory, layoutMemo) =>
        set({
          ...graph,
          layoutMemo,
          ...(resetHistory && { history: hist.emptyHistory() }),
        }),

      history: hist.emptyHistory(),
      takeSnapshot: () => {
        set({ history: hist.record(get().history, snapshotOf(get())) });
      },
      undo: () => {
        const result = hist.undo(get().history, snapshotOf(get()));
        if (result) set({ ...result.state, history: result.history });
      },
      redo: () => {
        const result = hist.redo(get().history, snapshotOf(get()));
        if (result) set({ ...result.state, history: result.history });
      },
    }),
    {
      // Only the diagram is saved; undo history starts fresh on reload.
      name: "diagram-flow:diagram",
      version: 3,
      partialize: ({
        nodes,
        edges,
        diagramType,
        mode,
        source,
        layoutMemo,
        style,
      }) => ({
        nodes,
        edges,
        diagramType,
        mode,
        source,
        layoutMemo,
        style,
      }),
      // v1 edges were plain React Flow edges without style data; v2 ones
      // baked the old default color into their arrowheads. Both are fixed
      // by deriving the markers again.
      migrate: (persisted, version) => {
        const state = persisted as Snapshot;
        if (version < 3) state.edges = state.edges.map((e) => withEdgeData(e));
        return state;
      },
    },
  ),
);
