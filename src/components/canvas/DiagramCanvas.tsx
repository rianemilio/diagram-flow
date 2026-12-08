import { useEffect, useState } from "react";
import {
  ReactFlow,
  Background,
  ConnectionMode,
  Controls,
  MiniMap,
  useReactFlow,
} from "@xyflow/react";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { useImageExport } from "../../hooks/useImageExport";
import { useCanvasDrop } from "../../hooks/useCanvasDrop";
import type { AppNode } from "../../types/diagram";
import { ZoneNode } from "../nodes/ZoneNode";
import { ServiceNode } from "../nodes/ServiceNode";
import { DiagramEdge } from "../edges/DiagramEdge";
import { PropertiesPanel } from "../panel/PropertiesPanel";
import { ContextMenu, type ContextMenuState } from "./ContextMenu";

const nodeTypes = { zone: ZoneNode, service: ServiceNode };
const edgeTypes = { diagram: DiagramEdge };

export function DiagramCanvas() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    takeSnapshot,
  } = useDiagramStore();
  const { deleteElements } = useReactFlow();
  const { copyImage } = useImageExport();
  const { onDrop, onNodeDragStop } = useCanvasDrop();
  const [menu, setMenu] = useState<ContextMenuState | null>(null);

  // Any click, anywhere on the page, closes the context menu.
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [menu]);

  return (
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
  );
}
