import type { PointerEvent } from "react";
import { EdgeLabelRenderer, useReactFlow } from "@xyflow/react";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { bendAt, type BendAxis } from "../../utils/bend";
import { EDGE_LABEL_Z_INDEX, withEdgeData } from "../../utils/edgeStyle";
import type { Point } from "../../utils/geometry";

type Props = {
  edgeId: string;
  axis: BendAxis;
  source: Point;
  target: Point;
  // The middle of the segment it moves.
  at: Point;
};

// A grip on a selected elbow's middle segment that drags where it turns.
export function BendHandle({ edgeId, axis, source, target, at }: Props) {
  const { screenToFlowPosition, updateEdge } = useReactFlow();

  const startDrag = (event: PointerEvent) => {
    event.stopPropagation();
    // The whole drag is one undo step.
    useDiagramStore.getState().takeSnapshot();
    const move = (e: globalThis.PointerEvent) => {
      const point = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      const bend = bendAt(axis, source, target, point);
      updateEdge(edgeId, (edge) => withEdgeData(edge, { bend }));
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  };

  return (
    <EdgeLabelRenderer>
      <div
        onPointerDown={startDrag}
        title="Arraste para mudar onde a linha dobra"
        className={`nodrag nopan absolute pointer-events-auto w-3 h-3 rounded-full bg-white border-2 border-blue-500 ${axis === "y" ? "cursor-ns-resize" : "cursor-ew-resize"}`}
        style={{
          transform: `translate(-50%, -50%) translate(${at.x}px, ${at.y}px)`,
          zIndex: EDGE_LABEL_Z_INDEX + 1,
        }}
      />
    </EdgeLabelRenderer>
  );
}
