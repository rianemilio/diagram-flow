import { useCallback } from "react";
import type { Connection, NodeChange } from "@xyflow/react";
import { useDiagramStore } from "./useDiagramStore";
import type { SeqNode } from "../types/sequence";
import type { DragPayload } from "../types/diagram";
import { appendNode } from "../dsl/insert";
import { iconToCode } from "../utils/genericIcons";
import { withoutVendorPrefix } from "../utils/iconNaming";
import {
  appendMessage,
  moveLine,
  removeActor,
  removeLines,
  reorderActors,
} from "../dsl/sequence/edit";

const ACTOR = "seq:actor:";
const actorName = (id: string | null) =>
  id?.startsWith(ACTOR) ? id.slice(ACTOR.length) : undefined;

const edit = (change: (source: string) => string) => {
  const { source, editSource } = useDiagramStore.getState();
  editSource(change(source));
};

// Where a dragged message lands: next to the closest other message.
function dropTarget(nodes: SeqNode[], moved: SeqNode) {
  const others = nodes.filter(
    (n) => n.type === "seqMessage" && n.id !== moved.id,
  );
  if (others.length === 0) return undefined;
  const closest = others.reduce((a, b) =>
    Math.abs(b.position.y - moved.position.y) <
    Math.abs(a.position.y - moved.position.y)
      ? b
      : a,
  );
  if (closest.type !== "seqMessage") return undefined;
  return {
    line: closest.data.line,
    after: moved.position.y > closest.position.y,
  };
}

// Canvas edits of a sequence diagram in freeform: each one rewrites the
// code, which then draws the canvas again.
export function useSequenceEditing() {
  const onConnect = useCallback(({ source, target }: Connection) => {
    const from = actorName(source);
    const to = actorName(target);
    if (from && to) edit((code) => appendMessage(code, from, to));
  }, []);

  // Columns follow the dropped actor's x; a message moves between others.
  const onDragStop = useCallback((moved: SeqNode, nodes: SeqNode[]) => {
    if (moved.type === "seqActor") {
      const order = nodes
        .filter((n) => n.type === "seqActor")
        .map((n) => (n.id === moved.id ? moved : n))
        .sort((a, b) => a.position.x - b.position.x)
        .map((n) => actorName(n.id)!);
      edit((code) => reorderActors(code, order));
    }
    if (moved.type !== "seqMessage") return;
    const target = dropTarget(nodes, moved);
    if (target)
      edit((code) =>
        moveLine(code, moved.data.line, target.line, target.after),
      );
  }, []);

  const onDelete = useCallback((deleted: SeqNode[]) => {
    const lines = deleted.flatMap((n) =>
      n.type === "seqMessage" ? [n.data.line] : [],
    );
    const actors = deleted.flatMap((n) =>
      n.type === "seqActor" ? [n.data.name] : [],
    );
    // Lines first: removing an actor renumbers the lines after it.
    edit((code) => actors.reduce(removeActor, removeLines(code, lines)));
  }, []);

  const onDropPayload = useCallback((payload: DragPayload) => {
    if (payload.nodeType !== "service") return;
    const name = withoutVendorPrefix(payload.label);
    edit((code) => appendNode(code, name, `icon: ${iconToCode(payload.icon)}`));
  }, []);

  return { onConnect, onDragStop, onDelete, onDropPayload };
}

// Dragging only slides actors sideways and messages up or down.
export function lockAxes(
  changes: NodeChange<SeqNode>[],
  laidOut: Map<string, SeqNode>,
): NodeChange<SeqNode>[] {
  return changes.map((change) => {
    if (change.type !== "position" || !change.position) return change;
    const origin = laidOut.get(change.id);
    if (!origin) return change;
    const position =
      origin.type === "seqActor"
        ? { x: change.position.x, y: origin.position.y }
        : { x: origin.position.x, y: change.position.y };
    return { ...change, position };
  });
}
