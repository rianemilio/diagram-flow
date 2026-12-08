import { useCallback } from "react";
import { useReactFlow } from "@xyflow/react";
import { useDiagramStore } from "./useDiagramStore";
import type { AppNode, DragPayload } from "../types/diagram";

// Dropping sidebar items onto the canvas and moving nodes between zones.
export function useCanvasDrop() {
  const nodes = useDiagramStore((s) => s.nodes);
  const addNode = useDiagramStore((s) => s.addNode);
  const updateNodeParent = useDiagramStore((s) => s.updateNodeParent);
  const { screenToFlowPosition, getNodes } = useReactFlow();

  const onNodeDragStop = useCallback(
    (_: React.MouseEvent, node: AppNode) => {
      if (node.type === "zone") return;
      const allNodes = getNodes();
      const absX =
        node.position.x +
        (node.parentId
          ? allNodes.find((n) => n.id === node.parentId)?.position.x || 0
          : 0);
      const absY =
        node.position.y +
        (node.parentId
          ? allNodes.find((n) => n.id === node.parentId)?.position.y || 0
          : 0);

      const targetZone = allNodes.find((n) => {
        if (n.type !== "zone") return false;
        const w = Number(n.style?.width ?? 0);
        const h = Number(n.style?.height ?? 0);
        return (
          absX >= n.position.x &&
          absX <= n.position.x + w &&
          absY >= n.position.y &&
          absY <= n.position.y + h
        );
      });

      if (node.parentId !== targetZone?.id) {
        const newPos = targetZone
          ? { x: absX - targetZone.position.x, y: absY - targetZone.position.y }
          : { x: absX, y: absY };
        setTimeout(() => updateNodeParent(node.id, targetZone?.id, newPos), 0);
      }
    },
    [getNodes, updateNodeParent],
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const dataRaw = event.dataTransfer.getData("application/reactflow");
      if (!dataRaw) return;
      const payload: DragPayload = JSON.parse(dataRaw);
      const pos = screenToFlowPosition({ x: event.clientX, y: event.clientY });

      const targetZone = nodes.find(
        (n) =>
          n.type === "zone" &&
          pos.x >= n.position.x &&
          pos.x <= n.position.x + Number(n.style?.width) &&
          pos.y >= n.position.y &&
          pos.y <= n.position.y + Number(n.style?.height),
      );

      const base = {
        id: `${payload.nodeType}-${Date.now()}`,
        position: targetZone
          ? {
              x: pos.x - targetZone.position.x,
              y: pos.y - targetZone.position.y,
            }
          : pos,
        parentId: targetZone?.id,
      };
      addNode(
        payload.nodeType === "zone"
          ? {
              ...base,
              type: "zone",
              data: { label: payload.label, color: payload.color },
              style: { width: 300, height: 200 },
            }
          : {
              ...base,
              type: "service",
              data: { label: payload.label, icon: payload.icon },
            },
      );
    },
    [screenToFlowPosition, addNode, nodes],
  );

  return { onDrop, onNodeDragStop };
}
