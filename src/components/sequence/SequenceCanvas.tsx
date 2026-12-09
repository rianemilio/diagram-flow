import { useEffect, useMemo } from "react";
import {
  ReactFlow,
  Background,
  ConnectionMode,
  Controls,
  MiniMap,
  useNodesState,
} from "@xyflow/react";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { useTheme } from "../../hooks/useTheme";
import { lockAxes, useSequenceEditing } from "../../hooks/useSequenceEditing";
import type { SeqNode } from "../../types/sequence";
import type { DragPayload } from "../../types/diagram";
import { DiagramAnnotations } from "../annotations/DiagramAnnotations";
import { SeqActorNode } from "./SeqActorNode";
import { SeqMessageNode } from "./SeqMessageNode";
import { MessageProperties } from "./MessageProperties";
import { SeqActivationNode, SeqBlockNode, SeqLifelineNode } from "./SeqParts";

const nodeTypes = {
  seqActor: SeqActorNode,
  seqLifeline: SeqLifelineNode,
  seqMessage: SeqMessageNode,
  seqActivation: SeqActivationNode,
  seqBlock: SeqBlockNode,
};

// Blocks span many messages and lifelines are thin lines: drawn filled
// they would hide the actors and messages that give the map its shape.
const miniMapColor = (node: SeqNode) => {
  if (node.type === "seqBlock" || node.type === "seqLifeline")
    return "transparent";
  return node.data.color || "var(--color-fg-subtle)";
};

type Props = { nodes: SeqNode[]; codeMode: boolean; title?: string };

// The canvas of a sequence diagram, always drawn from the code. In
// freeform, connecting actors, dragging, renaming and deleting rewrite the
// code instead of moving things freely.
export function SequenceCanvas({ nodes: laidOut, codeMode, title }: Props) {
  const [nodes, setNodes, onNodesChange] = useNodesState<SeqNode>(laidOut);
  const theme = useTheme((s) => s.theme);
  const style = useDiagramStore((s) => s.style);
  const editing = useSequenceEditing();
  const origins = useMemo(
    () => new Map(laidOut.map((n) => [n.id, n])),
    [laidOut],
  );

  // Keep the selection across a redraw, so the panel stays open while
  // its edits rewrite the code.
  useEffect(
    () =>
      setNodes((current) => {
        const selected = new Set(
          current.filter((n) => n.selected).map((n) => n.id),
        );
        return laidOut.map((n) =>
          selected.has(n.id) ? { ...n, selected: true } : n,
        );
      }),
    [laidOut, setNodes],
  );
  const picked = nodes.filter((n) => n.selected);
  const message =
    !codeMode && picked.length === 1 && picked[0].type === "seqMessage"
      ? picked[0]
      : undefined;

  const onDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const raw = event.dataTransfer.getData("application/reactflow");
    if (raw) editing.onDropPayload(JSON.parse(raw) as DragPayload);
  };

  return (
    <div
      className="flex-grow h-full relative"
      data-typeface={style.typeface}
      data-style-mode={style.styleMode}
    >
      <ReactFlow
        nodes={nodes}
        edges={[]}
        onNodesChange={(changes) => onNodesChange(lockAxes(changes, origins))}
        nodeTypes={nodeTypes}
        nodesDraggable={!codeMode}
        nodesConnectable={!codeMode}
        elementsSelectable={!codeMode}
        connectionMode={ConnectionMode.Loose}
        onConnect={editing.onConnect}
        onNodeDragStop={(_, moved) => {
          editing.onDragStop(moved, nodes);
          // Back to the layout: a drop that changes nothing must not leave
          // the node where it was dropped.
          setNodes(laidOut);
        }}
        deleteKeyCode={codeMode ? null : ["Backspace", "Delete"]}
        onBeforeDelete={async ({ nodes: deleted }) => {
          editing.onDelete(deleted);
          // The code drew these nodes; the next layout removes them.
          return false;
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={codeMode ? undefined : onDrop}
        fitView
        fitViewOptions={{ maxZoom: 1, padding: 0.2 }}
        colorMode={theme}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="var(--color-grid)" gap={20} />
        <DiagramAnnotations title={title} />
        <Controls showInteractive={false} />
        <MiniMap<SeqNode>
          pannable
          zoomable
          nodeColor={miniMapColor}
          nodeStrokeWidth={0}
        />
      </ReactFlow>
      {message && <MessageProperties message={message} />}
    </div>
  );
}
