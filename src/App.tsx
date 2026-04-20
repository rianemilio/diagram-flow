import { useCallback, useState, useRef } from "react";
import {
  ReactFlow,
  Background,
  useReactFlow,
  ReactFlowProvider,
  type Node,
} from "@xyflow/react";
import { toBlob } from "html-to-image";
import { useDiagramStore } from "./hooks/useDiagramStore";
import { ZoneNode } from "./components/nodes/ZoneNode";
import { ServiceNode } from "./components/nodes/ServiceNode";
import { Sidebar } from "./components/sidebar/Sidebar";
import { FaDownload, FaCopy } from "react-icons/fa";

const nodeTypes = {
  zone: ZoneNode,
  service: ServiceNode,
};

function FlowEditor() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, addNode } =
    useDiagramStore();
  const { screenToFlowPosition, getNode } = useReactFlow();

  // Estado para o Menu de Contexto
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  // --- LÓGICA DE DROP (PARENT/CHILD) ---
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const dataRaw = event.dataTransfer.getData("application/reactflow");
      if (!dataRaw) return;

      const { nodeType, label, icon, color } = JSON.parse(dataRaw);
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // Encontrar se soltamos em cima de uma zona existente
      const targetZone = nodes.find((n) => {
        if (n.type !== "zone") return false;
        const w = n.measured?.width ?? n.style?.width ?? 0;
        const h = n.measured?.height ?? n.style?.height ?? 0;
        return (
          position.x >= n.position.x &&
          position.x <= n.position.x + Number(w) &&
          position.y >= n.position.y &&
          position.y <= n.position.y + Number(h)
        );
      });

      const newNodeId = `${nodeType}-${Date.now()}`;

      // Se houver uma zona, calculamos a posição RELATIVA a ela
      const nodePosition = targetZone
        ? {
            x: position.x - targetZone.position.x,
            y: position.y - targetZone.position.y,
          }
        : position;

      const newNode = {
        id: newNodeId,
        type: nodeType,
        position: nodePosition,
        data: { label, icon, color: color || "#D69E2E" },
        parentId: targetZone?.id, // Define o pai
        extent: targetZone ? "parent" : undefined, // Prende dentro do pai
        ...(nodeType === "zone" ? { style: { width: 300, height: 200 } } : {}),
      };

      addNode(newNode as any);
    },
    [screenToFlowPosition, addNode, nodes],
  );

  // --- LÓGICA DE COPIAR IMAGEM ---
  const handleCopy = useCallback(async () => {
    setMenu(null);
    const flowElement = document.querySelector(".react-flow") as HTMLElement;
    if (!flowElement) return;

    try {
      const blob = await toBlob(flowElement, {
        backgroundColor: "#121212",
        style: { transform: "scale(1)" },
      });
      if (blob) {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        alert("Copiado para a área de transferência!");
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao copiar. Tente usar o botão de Exportar.");
    }
  }, []);

  // Abrir menu de contexto
  const onContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault();
    setMenu({ x: event.clientX, y: event.clientY });
  }, []);

  const closeMenu = useCallback(() => setMenu(null), []);

  return (
    <div
      className="w-screen h-screen bg-[#121212] flex flex-col select-none"
      onClick={closeMenu}
    >
      <header className="w-full h-14 border-b border-gray-800 bg-[#18181B] flex items-center justify-between px-6 z-10 shrink-0">
        <h1 className="text-white font-bold tracking-widest text-sm text-blue-500 uppercase">
          Diagram Flow
        </h1>
      </header>

      <div className="flex flex-grow overflow-hidden">
        <Sidebar />
        <div
          className="flex-grow h-full relative"
          onContextMenu={onContextMenu}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            onDragOver={onDragOver}
            onDrop={onDrop}
            fitView
            colorMode="dark"
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#222" gap={20} />
          </ReactFlow>

          {/* CUSTOM CONTEXT MENU */}
          {menu && (
            <div
              style={{ top: menu.y, left: menu.x }}
              className="fixed z-50 bg-[#1e1e1e] border border-gray-700 shadow-2xl rounded-lg py-2 min-w-[160px]"
            >
              <button
                onClick={handleCopy}
                className="w-full px-4 py-2 text-left text-sm text-gray-200 hover:bg-blue-600 flex items-center gap-3 transition-colors"
              >
                <FaCopy /> Copiar Diagrama (PNG)
              </button>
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
