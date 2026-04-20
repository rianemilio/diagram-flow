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
import { ZoneNode } from "./components/nodes/ZoneNode";
import { ServiceNode } from "./components/nodes/ServiceNode";
import { Sidebar } from "./components/sidebar/Sidebar";
import { FaDownload, FaCopy, FaTrash } from "react-icons/fa";

const nodeTypes = {
  zone: ZoneNode,
  service: ServiceNode,
};

function FlowEditor() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    deleteNode,
    updateNodeParent,
  } = useDiagramStore();
  const { screenToFlowPosition, getNodes } = useReactFlow();

  const [menu, setMenu] = useState<{
    x: number;
    y: number;
    type: "pane" | "node";
    id?: string;
  } | null>(null);

  const getFullDiagramImage = useCallback(
    async (format: "blob" | "png") => {
      const allNodes = getNodes();
      if (allNodes.length === 0) return null;
      const nodesWithAbs = allNodes.map((node) => {
        if (!node.parentId) return node;
        const parent = allNodes.find((n) => n.id === node.parentId);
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
      const viewportElement = document.querySelector(
        ".react-flow__viewport",
      ) as HTMLElement;
      if (!viewportElement) return null;

      const width = bounds.width + padding * 2;
      const height = bounds.height + padding * 2;
      const options = {
        backgroundColor: "#121212",
        width,
        height,
        pixelRatio: 2,
        style: {
          width: `${width}px`,
          height: `${height}px`,
          transform: `translate(${-bounds.x + padding}px, ${-bounds.y + padding}px) scale(1)`,
        },
      };

      return format === "blob"
        ? await toBlob(viewportElement, options)
        : await toPng(viewportElement, options);
    },
    [getNodes],
  );

  const handleCopy = useCallback(async () => {
    setMenu(null);
    setTimeout(async () => {
      const blob = await getFullDiagramImage("blob");
      if (blob instanceof Blob) {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        console.log("Copiado!");
      }
    }, 50);
  }, [getFullDiagramImage]);

  const exportAsPNG = useCallback(async () => {
    const dataUrl = await getFullDiagramImage("png");
    if (typeof dataUrl === "string") {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "architecture.png";
      a.click();
    }
  }, [getFullDiagramImage]);

  const onNodeDragStop = useCallback(
    (event: React.MouseEvent, node: any) => {
      if (node.type === "zone") return;

      const allNodes = getNodes();

      const absX = node.positionAbsolute?.x ?? node.position.x;
      const absY = node.positionAbsolute?.y ?? node.position.y;

      const targetZone = allNodes.find((n) => {
        if (n.type !== "zone") return false;
        const w = Number(n.measured?.width ?? n.style?.width ?? 0);
        const h = Number(n.measured?.height ?? n.style?.height ?? 0);
        const zAbsX = n.positionAbsolute?.x ?? n.position.x;
        const zAbsY = n.positionAbsolute?.y ?? n.position.y;

        return (
          absX >= zAbsX &&
          absX <= zAbsX + w &&
          absY >= zAbsY &&
          absY <= zAbsY + h
        );
      });

      const currentParentId = node.parentId;
      const newParentId = targetZone?.id;

      if (currentParentId !== newParentId) {
        const zAbsX =
          targetZone?.positionAbsolute?.x ?? targetZone?.position.x ?? 0;
        const zAbsY =
          targetZone?.positionAbsolute?.y ?? targetZone?.position.y ?? 0;

        const newPosition = targetZone
          ? { x: absX - zAbsX, y: absY - zAbsY }
          : { x: absX, y: absY };

        setTimeout(() => {
          updateNodeParent(node.id, newParentId, newPosition);
        }, 10);
      }
    },
    [getNodes, updateNodeParent],
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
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

      const nodePosition = targetZone
        ? {
            x: position.x - targetZone.position.x,
            y: position.y - targetZone.position.y,
          }
        : position;

      addNode({
        id: `${nodeType}-${Date.now()}`,
        type: nodeType,
        position: nodePosition,
        data: { label, icon, color: color || "#D69E2E" },
        parentId: targetZone?.id,
        ...(nodeType === "zone" ? { style: { width: 300, height: 200 } } : {}),
      } as any);
    },
    [screenToFlowPosition, addNode, nodes],
  );

  const onPaneContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setMenu({ x: e.clientX, y: e.clientY, type: "pane" });
  }, []);

  const onNodeContextMenu = useCallback((e: React.MouseEvent, node: any) => {
    e.preventDefault();
    setMenu({ x: e.clientX, y: e.clientY, type: "node", id: node.id });
  }, []);

  const handleDelete = () => {
    if (menu?.id) deleteNode(menu.id);
    setMenu(null);
  };

  return (
    <div
      className="w-screen h-screen bg-[#121212] flex flex-col select-none"
      onClick={() => setMenu(null)}
    >
      <header className="w-full h-14 border-b border-gray-800 bg-[#18181B] flex items-center justify-between px-6 z-10 shrink-0">
        <h1 className="text-white font-bold tracking-widest text-sm text-blue-500 uppercase">
          Diagram Flow
        </h1>
        <button
          onClick={exportAsPNG}
          className="flex items-center gap-2 bg-[#252525] text-gray-200 px-4 py-1.5 rounded-md border border-gray-700 text-sm hover:bg-[#333]"
        >
          <FaDownload /> Exportar PNG
        </button>
      </header>

      <div className="flex flex-grow overflow-hidden">
        <Sidebar />
        <div className="flex-grow h-full relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onNodeDragStop={onNodeDragStop}
            onPaneContextMenu={onPaneContextMenu}
            onNodeContextMenu={onNodeContextMenu}
            fitView
            colorMode="dark"
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#222" gap={20} />
          </ReactFlow>

          {menu && (
            <div
              style={{ top: menu.y, left: menu.x }}
              className="fixed z-50 bg-[#1e1e1e] border border-gray-700 shadow-2xl rounded-lg py-1.5 min-w-[180px]"
            >
              {menu.type === "pane" && (
                <button
                  onClick={handleCopy}
                  className="w-full px-4 py-2 text-left text-sm text-gray-200 hover:bg-blue-600 flex items-center gap-3"
                >
                  <FaCopy /> Copiar Tudo (PNG)
                </button>
              )}

              {menu.type === "node" && (
                <button
                  onClick={handleDelete}
                  className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-red-500 hover:text-white flex items-center gap-3"
                >
                  <FaTrash /> Deletar Elemento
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
