import type { TableColumn } from "../../types/diagram";
import type { ParseResult } from "../types";
import { indexOfTopLevel, stripComment } from "../scan";
import { parseNameAndProps } from "../props";
import { parseLegendStart } from "../legend";
import { createState, fail, type ParseState } from "../parseState";
import { finish, statement } from "../parser";
import { parseColumn, splitColumns } from "./columns";

type OpenTable = {
  name: string;
  columns: TableColumn[];
  line: number;
};

// The block ended on this line: the table spans from where it began.
function endTable(state: ParseState, table: OpenTable) {
  const node = state.nodes.get(table.name);
  if (node?.columns === table.columns) node.endLine = state.line;
}

function readColumns(state: ParseState, table: OpenTable, text: string) {
  for (const part of splitColumns(text)) {
    const { column, error } = parseColumn(part);
    if (error) fail(state, error);
    else if (column) table.columns.push(column);
  }
}

// A table that cannot be declared still has its block read to the end, so
// its closing brace is not taken for a stray one.
function declareTable(state: ParseState, head: string): OpenTable {
  const { name, props } = parseNameAndProps(head);
  const existing = state.nodes.get(name);
  const columns: TableColumn[] = [];
  if (!name || (existing && !existing.implicit)) {
    fail(
      state,
      name ? `"${name}" is already defined` : "A table needs a name before {",
    );
    return { name, columns, line: state.line };
  }
  state.nodes.set(name, {
    name,
    props: { ...existing?.props, ...props },
    isGroup: false,
    implicit: false,
    columns,
    line: state.line,
  });
  return { name, columns, line: state.line };
}

// Relationships may only join columns the table really has.
function checkColumns(state: ParseState, edgeLines: number[]) {
  state.edges.forEach((edge, i) => {
    const ends = [
      [edge.from, edge.fromColumn],
      [edge.to, edge.toColumn],
    ] as const;
    for (const [table, column] of ends) {
      const columns = state.nodes.get(table)?.columns;
      if (!column || !columns?.length) continue;
      if (!columns.some((c) => c.name === column))
        state.errors.push({
          line: edgeLines[i],
          message: `Table "${table}" has no column "${column}"`,
        });
    }
  });
}

// Reads Eraser-style entity relationship code: tables with columns, and
// relationships between tables or their columns.
export function parseEr(source: string): ParseResult {
  const state = createState();
  state.columnRefs = true;
  const edgeLines: number[] = [];
  let open: OpenTable | undefined;

  source.split("\n").forEach((raw, index) => {
    state.line = index + 1;
    const text = stripComment(raw).trim();
    if (!text) return;

    if (open) {
      const closes = text.endsWith("}");
      readColumns(state, open, closes ? text.slice(0, -1) : text);
      if (closes) {
        endTable(state, open);
        open = undefined;
      }
      return;
    }
    const brace =
      state.legendLine === undefined && !parseLegendStart(text)
        ? indexOfTopLevel(text, "{")
        : -1;
    if (brace === -1) {
      const before = state.edges.length;
      statement(state, text);
      for (let i = before; i < state.edges.length; i++) {
        edgeLines.push(state.line);
        state.edges[i].line = state.line;
      }
      return;
    }
    const table = declareTable(state, text.slice(0, brace));
    const body = text.slice(brace + 1).trim();
    const closes = body.endsWith("}");
    readColumns(state, table, closes ? body.slice(0, -1) : body);
    if (closes) endTable(state, table);
    else open = table;
  });
  if (open)
    state.errors.push({
      line: open.line,
      message: `Table "${open.name}" is never closed`,
    });
  checkColumns(state, edgeLines);
  // A table only named in a relationship is still a table, an empty one.
  for (const node of state.nodes.values()) node.columns ??= [];

  return finish(state);
}
