import { useCallback } from "react";
import { useReactFlow } from "@xyflow/react";
import { useDiagramStore } from "./useDiagramStore";

// Updates a node's data as one undoable step.
export function useUpdateNodeData<T extends Record<string, unknown>>(
  id: string,
) {
  const { updateNodeData } = useReactFlow();
  const takeSnapshot = useDiagramStore((s) => s.takeSnapshot);

  return useCallback(
    (patch: Partial<T>) => {
      takeSnapshot();
      updateNodeData(id, patch);
    },
    [id, takeSnapshot, updateNodeData],
  );
}
