import { useCallback } from "react";
import { useReactFlow } from "@xyflow/react";
import { useDiagramStore } from "./useDiagramStore";
import type { DiagramEdgeData } from "../types/diagram";
import { withEdgeData } from "../utils/edgeStyle";

// Restyles an edge as one undoable step, keeping its arrowheads in sync.
export function useUpdateEdgeData(id: string) {
  const { updateEdge } = useReactFlow();
  const takeSnapshot = useDiagramStore((s) => s.takeSnapshot);

  return useCallback(
    (patch: Partial<DiagramEdgeData>) => {
      takeSnapshot();
      updateEdge(id, (edge) => withEdgeData(edge, patch));
    },
    [id, takeSnapshot, updateEdge],
  );
}
