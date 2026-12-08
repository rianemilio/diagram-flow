import type { DragPayload } from "../../types/diagram";

// What the canvas drop handler reads to create the dragged node.
export const startDrag = (event: React.DragEvent, payload: DragPayload) => {
  event.dataTransfer.setData("application/reactflow", JSON.stringify(payload));
  event.dataTransfer.effectAllowed = "move";
};
