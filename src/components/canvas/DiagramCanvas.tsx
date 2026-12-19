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
import { useExport } from "../../hooks/useExport";
import { useTheme } from "../../hooks/useTheme";
import { DEFAULT_EDGE_COLORS } from "../../utils/edgeStyle";
import { useCanvasDrop } from "../../hooks/useCanvasDrop";
import type { AppNode } from "../../types/diagram";
import { ZoneNode } from "../nodes/ZoneNode";
import { ServiceNode } from "../nodes/ServiceNode";
import { ShapeNode } from "../nodes/ShapeNode";
import { TableNode } from "../nodes/TableNode";
import { DiagramEdge } from "../edges/DiagramEdge";
import { PropertiesPanel } from "../panel/PropertiesPanel";
import { ContextMenu, type ContextMenuState } from "./ContextMenu";
import { DiagramAnnotations } from "../annotations/DiagramAnnotations";
import type { DslLegend } from "../../dsl/types";
import {
  connectTables,
  deleteFromCanvas,
  useIsErFreeform,
} from "../../hooks/useErEditing";

type Props = {
  codeMode: boolean;
  // Title and legend only exist in diagram code.
  annotations?: { title?: string; legend?: DslLegend };
};

const nodeTypes = {
  zone: ZoneNode,
  service: ServiceNode,
  shape: ShapeNode,
  table: TableNode,
};
const edgeTypes = { diagram: DiagramEdge };

// In code mode the canvas only moves and resizes things: structure and
// content come from the code. An ER diagram in freeform is edited here
// too, but each edit is written into its code.
export function DiagramCanvas({ codeMode, annotations }: Props) {
  const erFreeform = useIsErFreeform();
  const er = useDiagramStore((s) => s.diagramType === "er");
  const editable = !codeMode || erFreeform;
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    takeSnapshot,
  } = useDiagramStore();
  const { deleteElements } = useReactFlow();
  const { copyPng } = useExport();
  const { onDrop, onNodeDragStop } = useCanvasDrop();
  const [menu, setMenu] = useState<ContextMenuState | null>(null);
  const theme = useTheme((s) => s.theme);
  const style = useDiagramStore((s) => s.style);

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
      data-typeface={style.typeface}
      data-style-mode={style.styleMode}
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
        onConnect={er ? connectTables : onConnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        connectionMode={ConnectionMode.Loose}
        onDragOver={(e) => e.preventDefault()}
        onDrop={codeMode ? undefined : onDrop}
        onNodeDragStart={takeSnapshot}
        onSelectionDragStart={takeSnapshot}
        onNodeDragStop={codeMode ? undefined : onNodeDragStop}
        onBeforeDelete={async ({ nodes, edges }) => {
          if (er) {
            // The code redraws the canvas, so nothing is deleted here.
            deleteFromCanvas(
              nodes.map((n) => n.id),
              edges.map((e) => e.id),
            );
            return false;
          }
          if (nodes.length > 0 || edges.length > 0) takeSnapshot();
          return true;
        }}
        deleteKeyCode={editable ? ["Backspace", "Delete"] : null}
        nodesConnectable={editable}
        onNodeContextMenu={(e, n) => {
          e.preventDefault();
          if (editable)
            setMenu({ x: e.clientX, y: e.clientY, type: "node", id: n.id });
        }}
        fitView
        fitViewOptions={{ maxZoom: 1, padding: 0.2 }}
        snapToGrid
        snapGrid={[10, 10]}
        colorMode={theme}
        defaultMarkerColor={DEFAULT_EDGE_COLORS[theme]}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="var(--color-grid)" gap={20} />
        {annotations && <DiagramAnnotations {...annotations} />}
        <Controls showInteractive={false} />
        <MiniMap<AppNode>
          pannable
          zoomable
          nodeColor={(n) =>
            ("color" in n.data && n.data.color) || "var(--color-fg-subtle)"
          }
          nodeStrokeWidth={0}
        />
      </ReactFlow>

      {editable && <PropertiesPanel nodes={nodes} edges={edges} />}

      {menu && (
        <ContextMenu
          menu={menu}
          onCopyImage={() => {
            setMenu(null);
            copyPng();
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
