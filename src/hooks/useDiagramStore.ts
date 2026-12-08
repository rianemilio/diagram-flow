import { create } from "zustand";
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
};

const initialNodes: AppNode[] = [];

const initialEdges: AppEdge[] = [];

export const useDiagramStore = create<DiagramState>((set, get) => ({
  nodes: initialNodes,
  edges: initialEdges,
  onNodesChange: (changes: NodeChange<AppNode>[]) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) as AppNode[] });
  },
  onEdgesChange: (changes: EdgeChange[]) => {
    set({ edges: applyEdgeChanges(changes, get().edges) });
  },
  onConnect: (connection: Connection) => {
    set({ edges: addEdge(connection, get().edges) });
  },
  addNode: (node: AppNode) => {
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
}));
