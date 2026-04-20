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

type DiagramState = {
  nodes: AppNode[];
  edges: AppEdge[];
  onNodesChange: OnNodesChange<AppNode>;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  addNode: (node: AppNode) => void;
  deleteNode: (id: string) => void;
  updateNodeParent: (
    id: string,
    newParentId?: string,
    newPosition?: { x: number; y: number },
  ) => void;
};

const initialNodes: AppNode[] = [
  {
    id: "zone-backend",
    type: "zone",
    position: { x: 250, y: 100 },
    data: { label: "BACKEND SERVICES", color: "#D69E2E" },
    style: { width: 400, height: 250 },
  },
  {
    id: "zone-data",
    type: "zone",
    position: { x: 700, y: 100 },
    data: { label: "DATA LAYER", color: "#38A169" },
    style: { width: 300, height: 250 },
  },
  {
    id: "api-gateway",
    type: "service",
    position: { x: 40, y: 80 },
    data: { label: "API Gateway", icon: "FaAws" },
    parentId: "zone-backend",
  },
  {
    id: "postgres",
    type: "service",
    position: { x: 80, y: 80 },
    data: { label: "PostgreSQL", icon: "SiPostgresql" },
    parentId: "zone-data",
  },
];

const initialEdges: AppEdge[] = [
  {
    id: "e1",
    source: "api-gateway",
    target: "postgres",
    animated: true,
    style: { stroke: "#a1a1aa" },
  },
];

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

  deleteNode: (id: string) => {
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== id),
      edges: state.edges.filter((e) => e.source !== id && e.target !== id),
    }));
  },

  updateNodeParent: (id, newParentId, newPosition) => {
    set((state) => ({
      nodes: state.nodes.map((n) => {
        if (n.id === id) {
          return {
            ...n,
            parentId: newParentId,
            position: newPosition || n.position,
          };
        }
        return n;
      }),
    }));
  },
}));
