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
import type { AppNode, AppEdge } from "../types/diagram";
import { sortParentsFirst } from "../utils/nodeOrder";
import * as hist from "../utils/history";

type Snapshot = { nodes: AppNode[]; edges: AppEdge[] };

type DiagramState = {
  nodes: AppNode[];
  edges: AppEdge[];
  onNodesChange: OnNodesChange<AppNode>;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  addNode: (node: AppNode) => void;
  updateNodeParent: (
    id: string,
    newParentId?: string,
    newPosition?: { x: number; y: number },
  ) => void;
  setDiagram: (nodes: AppNode[], edges: AppEdge[]) => void;
  clearDiagram: () => void;
  history: hist.History<Snapshot>;
  // Call right before a user action so it can be undone as one step.
  takeSnapshot: () => void;
  undo: () => void;
  redo: () => void;
};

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
      onEdgesChange: (changes: EdgeChange[]) => {
        set({ edges: applyEdgeChanges(changes, get().edges) });
      },
      onConnect: (connection: Connection) => {
        get().takeSnapshot();
        set({ edges: addEdge(connection, get().edges) });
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
        set({ nodes: [], edges: [] });
      },

      history: hist.emptyHistory(),
      takeSnapshot: () => {
        const { nodes, edges, history } = get();
        set({ history: hist.record(history, { nodes, edges }) });
      },
      undo: () => {
        const { nodes, edges, history } = get();
        const result = hist.undo(history, { nodes, edges });
        if (result) set({ ...result.state, history: result.history });
      },
      redo: () => {
        const { nodes, edges, history } = get();
        const result = hist.redo(history, { nodes, edges });
        if (result) set({ ...result.state, history: result.history });
      },
    }),
    {
      // Only the diagram is saved; undo history starts fresh on reload.
      name: "diagram-flow:diagram",
      version: 1,
      partialize: ({ nodes, edges }) => ({ nodes, edges }),
    },
  ),
);
