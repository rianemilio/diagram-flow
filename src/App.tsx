import { useState } from "react";
import {
  ReactFlow,
  Background,
  useReactFlow,
  ReactFlowProvider,
} from "@xyflow/react";
import { useDiagramStore } from "./hooks/useDiagramStore";
import { useImageExport } from "./hooks/useImageExport";
import { useCanvasDrop } from "./hooks/useCanvasDrop";
import { ZoneNode } from "./components/nodes/ZoneNode";
import { ServiceNode } from "./components/nodes/ServiceNode";
import { Sidebar } from "./components/sidebar/Sidebar";
import { Header } from "./components/layout/Header";
import {
  ContextMenu,
  type ContextMenuState,
} from "./components/canvas/ContextMenu";

const nodeTypes = { zone: ZoneNode, service: ServiceNode };

function FlowEditor() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect } =
    useDiagramStore();
  const { deleteElements } = useReactFlow();
  const { copyImage, downloadImage } = useImageExport();
  const { onDrop, onNodeDragStop } = useCanvasDrop();
  const [menu, setMenu] = useState<ContextMenuState | null>(null);

  return (
    <div
      className="w-screen h-screen bg-[#121212] flex flex-col select-none overflow-hidden"
      onClick={() => setMenu(null)}
    >
      <Header onExport={downloadImage} />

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
            <ContextMenu
              menu={menu}
              onCopyImage={() => {
                setMenu(null);
                copyImage();
              }}
              onDeleteNode={(id) => {
                setMenu(null);
                deleteElements({ nodes: [{ id }] });
              }}
            />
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
