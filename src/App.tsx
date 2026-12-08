import { useCallback, useState } from "react";
import {
  ReactFlow,
  Background,
  useReactFlow,
  ReactFlowProvider,
  getNodesBounds,
} from "@xyflow/react";
import { toBlob, toPng } from "html-to-image";
import { useDiagramStore } from "./hooks/useDiagramStore";
import type { AppNode, DragPayload } from "./types/diagram";
import { ZoneNode } from "./components/nodes/ZoneNode";
import { ServiceNode } from "./components/nodes/ServiceNode";
import { Sidebar } from "./components/sidebar/Sidebar";
import { FaDownload, FaCopy, FaTrash } from "react-icons/fa";

const nodeTypes = { zone: ZoneNode, service: ServiceNode };

function FlowEditor() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    updateNodeParent,
  } = useDiagramStore();
  const { screenToFlowPosition, getNodes, deleteElements } = useReactFlow();

  const [menu, setMenu] = useState<{
    x: number;
    y: number;
    type: "pane" | "node";
    id?: string;
  } | null>(null);

  // Renders the whole diagram, not just the visible viewport.
  const getExportTarget = useCallback(() => {
    const allNodes = getNodes();
    if (allNodes.length === 0) return null;
    const element = document.querySelector<HTMLElement>(".react-flow__viewport");
    if (!element) return null;

    const nodesWithAbs = allNodes.map((node) => {
      const parent = node.parentId
        ? allNodes.find((n) => n.id === node.parentId)
        : undefined;
      if (!parent) return node;
      return {
        ...node,
        position: {
          x: node.position.x + parent.position.x,
          y: node.position.y + parent.position.y,
        },
      };
    });

    const bounds = getNodesBounds(nodesWithAbs);
    const padding = 40;
    const options = {
      backgroundColor: "#121212",
      width: bounds.width + padding * 2,
      height: bounds.height + padding * 2,
      pixelRatio: 2,
      style: {
        transform: `translate(${-bounds.x + padding}px, ${-bounds.y + padding}px) scale(1)`,
      },
    };
    return { element, options };
  }, [getNodes]);

  const handleCopy = useCallback(async () => {
    setMenu(null);
    const target = getExportTarget();
    if (!target) return;
    const blob = await toBlob(target.element, target.options);
    if (blob)
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
  }, [getExportTarget]);

  const handleDownload = useCallback(async () => {
    const target = getExportTarget();
    if (!target) return;
    const a = document.createElement("a");
    a.href = await toPng(target.element, target.options);
    a.download = "diagram.png";
    a.click();
  }, [getExportTarget]);

  // --- DRAG & DROP E PARENTING ---
  const onNodeDragStop = useCallback(
    (_: React.MouseEvent, node: AppNode) => {
      if (node.type === "zone") return;
      const allNodes = getNodes();
      const absX =
        node.position.x +
        (node.parentId
          ? allNodes.find((n) => n.id === node.parentId)?.position.x || 0
          : 0);
      const absY =
        node.position.y +
        (node.parentId
          ? allNodes.find((n) => n.id === node.parentId)?.position.y || 0
          : 0);

      const targetZone = allNodes.find((n) => {
        if (n.type !== "zone") return false;
        const w = Number(n.style?.width ?? 0);
        const h = Number(n.style?.height ?? 0);
        return (
          absX >= n.position.x &&
          absX <= n.position.x + w &&
          absY >= n.position.y &&
          absY <= n.position.y + h
        );
      });

      if (node.parentId !== targetZone?.id) {
        const newPos = targetZone
          ? { x: absX - targetZone.position.x, y: absY - targetZone.position.y }
          : { x: absX, y: absY };
        setTimeout(() => updateNodeParent(node.id, targetZone?.id, newPos), 0);
      }
    },
    [getNodes, updateNodeParent],
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const dataRaw = event.dataTransfer.getData("application/reactflow");
      if (!dataRaw) return;
      const payload: DragPayload = JSON.parse(dataRaw);
      const pos = screenToFlowPosition({ x: event.clientX, y: event.clientY });

      const targetZone = nodes.find(
        (n) =>
          n.type === "zone" &&
          pos.x >= n.position.x &&
          pos.x <= n.position.x + Number(n.style?.width) &&
          pos.y >= n.position.y &&
          pos.y <= n.position.y + Number(n.style?.height),
      );

      const base = {
        id: `${payload.nodeType}-${Date.now()}`,
        position: targetZone
          ? {
              x: pos.x - targetZone.position.x,
              y: pos.y - targetZone.position.y,
            }
          : pos,
        parentId: targetZone?.id,
      };
      addNode(
        payload.nodeType === "zone"
          ? {
              ...base,
              type: "zone",
              data: { label: payload.label, color: payload.color },
              style: { width: 300, height: 200 },
            }
          : {
              ...base,
              type: "service",
              data: { label: payload.label, icon: payload.icon },
            },
      );
    },
    [screenToFlowPosition, addNode, nodes],
  );

  return (
    <div
      className="w-screen h-screen bg-[#121212] flex flex-col select-none overflow-hidden"
      onClick={() => setMenu(null)}
    >
      <header className="h-14 border-b border-gray-800 bg-[#18181B] flex items-center justify-between px-6 z-10 shrink-0">
        <h1 className="text-blue-500 font-bold tracking-widest text-sm uppercase">
          Diagram Flow
        </h1>

        <div className="flex gap-3">
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 bg-[#252525] text-gray-200 px-4 py-1.5 rounded border border-gray-700 text-sm hover:bg-[#333]"
          >
            <FaDownload /> Exportar
          </button>
        </div>
      </header>

      <div className="flex flex-grow relative overflow-hidden">
        <Sidebar />

        <div
          className="flex-grow h-full relative"
          onContextMenu={(e) => {
            e.preventDefault();
            setMenu({ x: e.clientX, y: e.clientY, type: "pane" });
          }}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onNodeDragStop={onNodeDragStop}
            onNodeContextMenu={(e, n) => {
              e.preventDefault();
              setMenu({ x: e.clientX, y: e.clientY, type: "node", id: n.id });
            }}
            fitView
            colorMode="dark"
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#222" gap={20} />
          </ReactFlow>

          {menu && (
            <div
              style={{ top: menu.y, left: menu.x }}
              className="fixed z-50 bg-[#1e1e1e] border border-gray-700 rounded py-2 shadow-xl min-w-[150px]"
            >
              {menu.type === "pane" && (
                <button
                  onClick={handleCopy}
                  className="w-full px-4 py-2 text-left text-sm text-gray-200 hover:bg-blue-600"
                >
                  <FaCopy className="inline mr-2" />
                  Copiar PNG
                </button>
              )}
              {menu.type === "node" && (
                <button
                  onClick={() => {
                    if (menu.id) deleteElements({ nodes: [{ id: menu.id }] });
                    setMenu(null);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-red-500"
                >
                  <FaTrash className="inline mr-2" />
                  Deletar
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <FlowEditor />
    </ReactFlowProvider>
  );
}
