import type { Connection } from "@xyflow/react";
import { useDiagramStore } from "./useDiagramStore";
import {
  appendRelation,
  appendTable,
  removeRelation,
  removeTable,
  updateRelation,
  updateTable,
  type RelationPatch,
  type TablePatch,
} from "../dsl/er/edit";

const TABLE = "dsl:";
const RELATION = "dsl:e";

export const tableNameOf = (nodeId: string) => nodeId.slice(TABLE.length);
export const relationIndexOf = (edgeId: string) =>
  Number(edgeId.slice(RELATION.length));

// Canvas edits of an ER diagram: each one rewrites the code, which then
// draws the canvas again, as one undoable step.
const edit = (change: (source: string) => string) => {
  const { source, editSource } = useDiagramStore.getState();
  editSource(change(source));
};

export const addTable = () => edit(appendTable);

export const editTable = (nodeId: string, patch: TablePatch) =>
  edit((code) => updateTable(code, tableNameOf(nodeId), patch));

export const editRelation = (edgeId: string, patch: RelationPatch) =>
  edit((code) => updateRelation(code, relationIndexOf(edgeId), patch));

export const connectTables = ({ source, target }: Connection) =>
  edit((code) =>
    appendRelation(code, tableNameOf(source), tableNameOf(target)),
  );

// Relationships go first, last to first, so the numbers of the ones still
// to remove do not change under them; then the tables.
export const deleteFromCanvas = (nodeIds: string[], edgeIds: string[]) =>
  edit((code) => {
    const withoutRelations = edgeIds
      .map(relationIndexOf)
      .sort((a, b) => b - a)
      .reduce(removeRelation, code);
    return nodeIds.map(tableNameOf).reduce(removeTable, withoutRelations);
  });

// ER diagrams are edited on the canvas only in freeform; in code mode the
// code panel is the way.
export const useIsErFreeform = () =>
  useDiagramStore((s) => s.diagramType === "er" && s.mode === "freeform");
