import { useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  ConnectionMode,
  Controls,
  MiniMap,
  useReactFlow,
  ReactFlowProvider,
} from "@xyflow/react";
import { useDiagramStore } from "./hooks/useDiagramStore";
import { useImageExport } from "./hooks/useImageExport";
import { useCanvasDrop } from "./hooks/useCanvasDrop";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useClipboard } from "./hooks/useClipboard";
import type { AppNode } from "./types/diagram";
import { ZoneNode } from "./components/nodes/ZoneNode";
import { ServiceNode } from "./components/nodes/ServiceNode";
import { DiagramEdge } from "./components/edges/DiagramEdge";
import { Sidebar } from "./components/sidebar/Sidebar";
import { Header } from "./components/layout/Header";
import { PropertiesPanel } from "./components/panel/PropertiesPanel";
import {
  ContextMenu,
  type ContextMenuState,
} from "./components/canvas/ContextMenu";

const nodeTypes = { zone: ZoneNode, service: ServiceNode };
const edgeTypes = { diagram: DiagramEdge };

function FlowEditor() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    history,
    takeSnapshot,
    undo,
    redo,
    clearDiagram,
  } = useDiagramStore();
  const { deleteElements } = useReactFlow();
  const { copyImage, downloadImage } = useImageExport();
  const { onDrop, onNodeDragStop } = useCanvasDrop();
  const [menu, setMenu] = useState<ContextMenuState | null>(null);

  const clipboard = useClipboard();
  const shortcuts = useMemo(
    () => ({
      "mod+z": undo,
      "mod+shift+z": redo,
      "mod+y": redo,
      "mod+c": clipboard.copy,
      "mod+v": clipboard.paste,
      "mod+d": clipboard.duplicate,
      "mod+a": clipboard.selectAll,
    }),
    [undo, redo, clipboard],
  );
  useKeyboardShortcuts(shortcuts);

  return (
    <div
      className="w-screen h-screen bg-[#121212] flex flex-col select-none overflow-hidden"
      onClick={() => setMenu(null)}
    >
      <Header
        onNew={clearDiagram}
        onExport={downloadImage}
        onUndo={undo}
        onRedo={redo}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
      />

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
            edgeTypes={edgeTypes}
            connectionMode={ConnectionMode.Loose}
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onNodeDragStart={takeSnapshot}
            onSelectionDragStart={takeSnapshot}
            onNodeDragStop={onNodeDragStop}
            onBeforeDelete={async ({ nodes, edges }) => {
              if (nodes.length > 0 || edges.length > 0) takeSnapshot();
              return true;
            }}
            deleteKeyCode={["Backspace", "Delete"]}
            onNodeContextMenu={(e, n) => {
              e.preventDefault();
              setMenu({ x: e.clientX, y: e.clientY, type: "node", id: n.id });
            }}
            fitView
            fitViewOptions={{ maxZoom: 1, padding: 0.2 }}
            snapToGrid
            snapGrid={[10, 10]}
            colorMode="dark"
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#222" gap={20} />
            <Controls showInteractive={false} />
            <MiniMap<AppNode>
              pannable
              zoomable
              nodeColor={(n) => (n.type === "zone" ? n.data.color : "#666")}
              nodeStrokeWidth={0}
            />
          </ReactFlow>

          <PropertiesPanel nodes={nodes} edges={edges} />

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
