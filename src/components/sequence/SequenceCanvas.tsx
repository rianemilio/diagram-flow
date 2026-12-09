import { useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
} from "@xyflow/react";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { useTheme } from "../../hooks/useTheme";
import type { SeqNode } from "../../types/sequence";
import { DiagramAnnotations } from "../annotations/DiagramAnnotations";
import { SeqActorNode } from "./SeqActorNode";
import { SeqMessageNode } from "./SeqMessageNode";
import {
  SeqActivationNode,
  SeqBlockNode,
  SeqLifelineNode,
} from "./SeqParts";

const nodeTypes = {
  seqActor: SeqActorNode,
  seqLifeline: SeqLifelineNode,
  seqMessage: SeqMessageNode,
  seqActivation: SeqActivationNode,
  seqBlock: SeqBlockNode,
};

type Props = { nodes: SeqNode[]; codeMode: boolean; title?: string };

// The canvas of a sequence diagram: drawn from the code, so nothing here
// moves freely; selection is kept locally until the code changes.
export function SequenceCanvas({ nodes: laidOut, codeMode, title }: Props) {
  const [nodes, setNodes, onNodesChange] = useNodesState<SeqNode>(laidOut);
  const theme = useTheme((s) => s.theme);
  const style = useDiagramStore((s) => s.style);

  useEffect(() => setNodes(laidOut), [laidOut, setNodes]);

  return (
    <div
      className="flex-grow h-full relative"
      data-typeface={style.typeface}
      data-style-mode={style.styleMode}
    >
      <ReactFlow
        nodes={nodes}
        edges={[]}
        onNodesChange={onNodesChange}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={!codeMode}
        deleteKeyCode={null}
        fitView
        fitViewOptions={{ maxZoom: 1, padding: 0.2 }}
        colorMode={theme}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="var(--color-grid)" gap={20} />
        <DiagramAnnotations title={title} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
