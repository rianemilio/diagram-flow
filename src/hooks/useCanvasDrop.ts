import { useCallback } from "react";
import { useReactFlow } from "@xyflow/react";
import { useDiagramStore } from "./useDiagramStore";
import type { AppNode, DragPayload } from "../types/diagram";
import { findInnermostAt, type Point, type Rect } from "../utils/geometry";

type NodeBase = Pick<AppNode, "id" | "position" | "parentId">;

function nodeFromPayload(payload: DragPayload, base: NodeBase): AppNode {
  switch (payload.nodeType) {
    case "zone":
      return {
        ...base,
        type: "zone",
        data: { label: payload.label, color: payload.color },
        style: { width: 300, height: 200 },
      };
    case "service":
      return {
        ...base,
        type: "service",
        data: { label: payload.label, icon: payload.icon },
      };
    case "shape":
      return {
        ...base,
        type: "shape",
        data: { label: payload.label, shape: payload.shape },
      };
  }
}

// Dropping sidebar items onto the canvas and moving nodes between zones.
export function useCanvasDrop() {
  const addNode = useDiagramStore((s) => s.addNode);
  const updateNodeParent = useDiagramStore((s) => s.updateNodeParent);
  const { screenToFlowPosition, getNodes, getInternalNode } = useReactFlow();

  // Absolute position and measured size, which account for nested zones
  // and resizing (node.position is parent-relative, style.width is stale).
  const absoluteRect = useCallback(
    (id: string): Rect | undefined => {
      const internal = getInternalNode(id);
      if (!internal) return undefined;
      return {
        ...internal.internals.positionAbsolute,
        width: internal.measured.width ?? 0,
        height: internal.measured.height ?? 0,
      };
    },
    [getInternalNode],
  );

  const findZoneAt = useCallback(
    (point: Point, excludeId?: string) => {
      const zones = getNodes()
        .filter((n) => n.type === "zone" && n.id !== excludeId)
        .flatMap((n) => {
          const rect = absoluteRect(n.id);
          return rect ? [{ ...rect, id: n.id }] : [];
        });
      return findInnermostAt(zones, point);
    },
    [getNodes, absoluteRect],
  );

  const onNodeDragStop = useCallback(
    (_: React.MouseEvent, node: AppNode) => {
      if (node.type === "zone") return;
      const rect = absoluteRect(node.id);
      if (!rect) return;
      const center = {
        x: rect.x + rect.width / 2,
        y: rect.y + rect.height / 2,
      };
      const zone = findZoneAt(center, node.id);
      if (node.parentId === zone?.id) return;

      const newPos = zone
        ? { x: rect.x - zone.x, y: rect.y - zone.y }
        : { x: rect.x, y: rect.y };
      setTimeout(() => updateNodeParent(node.id, zone?.id, newPos), 0);
    },
    [absoluteRect, findZoneAt, updateNodeParent],
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const dataRaw = event.dataTransfer.getData("application/reactflow");
      if (!dataRaw) return;
      const payload: DragPayload = JSON.parse(dataRaw);
      const pos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      const zone = findZoneAt(pos);

      const base = {
        id: `${payload.nodeType}-${Date.now()}`,
        position: zone ? { x: pos.x - zone.x, y: pos.y - zone.y } : pos,
        parentId: zone?.id,
      };
      addNode(nodeFromPayload(payload, base));
    },
    [screenToFlowPosition, findZoneAt, addNode],
  );

  return { onDrop, onNodeDragStop };
}
