import type { ArrowDirection, TableColumn } from "../../types/diagram";
import { operatorFor } from "../arrows";
import { formatProps, quoteName } from "../serializer";
import type { DslDiagram, DslEdge, DslNode } from "../types";
import { columnLine } from "./columns";
import { parseEr } from "./parser";

// Canvas edits of an ER diagram, done by rewriting its code: the code
// stays the only source of truth. A table's block, or a relationship's
// line, is written again from what the parser read, so edits never drop
// part of a line such as `a, b > c`; comments inside what is rewritten go.

type Edit = { from: number; to: number; text: string[] };

// Edits apply from the bottom up, so line numbers stay valid.
function apply(source: string, edits: Edit[]) {
  const lines = source.split("\n");
  for (const { from, to, text } of [...edits].sort((a, b) => b.from - a.from))
    lines.splice(from - 1, to - from + 1, ...text);
  return lines.join("\n");
}

const indentOf = (source: string, line: number) =>
  /^\s*/.exec(source.split("\n")[line - 1] ?? "")![0];

const appendLines = (source: string, text: string[]) => {
  const body = source.trimEnd();
  return `${body ? `${body}\n` : ""}${text.join("\n")}\n`;
};

const uniqueName = (taken: Set<string>, base: string) => {
  let name = `${base}_1`;
  for (let n = 2; taken.has(name); n++) name = `${base}_${n}`;
  return name;
};

function tableBlock(
  indent: string,
  name: string,
  props: Record<string, string>,
  columns: TableColumn[],
) {
  const head = `${indent}${quoteName(name)}${formatProps(Object.entries(props))}`;
  return [
    `${head} {`,
    ...columns.map((c) => `${indent}  ${columnLine(c)}`),
    `${indent}}`,
  ];
}

const end = (table: string, column?: string) =>
  quoteName(column ? `${table}.${column}` : table);

export function relationLine(e: DslEdge) {
  const head = `${end(e.from, e.fromColumn)} ${operatorFor(e)} ${end(e.to, e.toColumn)}`;
  const tail = `${e.label ? quoteName(e.label) : ""}${formatProps(Object.entries(e.props))}`;
  return tail.trim() ? `${head}: ${tail.trim()}` : head;
}

// Rewrites the lines holding relationships `change` touches: it returns
// the relationship as it should be, or null to drop it.
function relationEdits(
  source: string,
  diagram: DslDiagram,
  change: (edge: DslEdge) => DslEdge | null,
): Edit[] {
  const byLine = new Map<number, DslEdge[]>();
  for (const edge of diagram.edges)
    if (edge.line)
      byLine.set(edge.line, [...(byLine.get(edge.line) ?? []), edge]);
  const edits: Edit[] = [];
  for (const [line, edges] of byLine) {
    const changed = edges.map(change);
    if (changed.every((e, i) => e === edges[i])) continue;
    const indent = indentOf(source, line);
    const text = changed.flatMap((e) => (e ? [indent + relationLine(e)] : []));
    edits.push({ from: line, to: line, text });
  }
  return edits;
}

const findTable = (diagram: DslDiagram, name: string): DslNode | undefined =>
  diagram.nodes.find((n) => n.name === name);

export function appendTable(source: string) {
  const { diagram } = parseEr(source);
  const name = uniqueName(new Set(diagram.nodes.map((n) => n.name)), "table");
  return appendLines(
    source,
    tableBlock("", name, {}, [{ name: "id", type: "string", key: "pk" }]),
  );
}

export type TablePatch = {
  name?: string;
  // A color of null clears it.
  color?: string | null;
  columns?: TableColumn[];
};

export function updateTable(source: string, name: string, patch: TablePatch) {
  const { diagram } = parseEr(source);
  const table = findTable(diagram, name);
  const next = patch.name?.trim() || name;
  if (!table || (next !== name && findTable(diagram, next))) return source;

  const edits = relationEdits(source, diagram, (e) =>
    e.from === name || e.to === name
      ? {
          ...e,
          from: e.from === name ? next : e.from,
          to: e.to === name ? next : e.to,
        }
      : e,
  );
  const props = { ...table.props };
  if (patch.color) props.color = patch.color;
  else if (patch.color === null) delete props.color;
  const columns = patch.columns ?? table.columns ?? [];
  const block = (indent: string) => tableBlock(indent, next, props, columns);

  if (table.line) {
    const to = table.endLine ?? table.line;
    edits.push({
      from: table.line,
      to,
      text: block(indentOf(source, table.line)),
    });
    return apply(source, edits);
  }
  // A table only named in a relationship gets its block on first edit.
  return appendLines(apply(source, edits), block(""));
}

export function removeTable(source: string, name: string) {
  const { diagram } = parseEr(source);
  const table = findTable(diagram, name);
  const edits = relationEdits(source, diagram, (e) =>
    e.from === name || e.to === name ? null : e,
  );
  if (table?.line)
    edits.push({ from: table.line, to: table.endLine ?? table.line, text: [] });
  return apply(source, edits);
}

export const appendRelation = (source: string, from: string, to: string) =>
  appendLines(source, [
    relationLine({
      from,
      to,
      arrow: "forward",
      dashed: false,
      props: {},
    }),
  ]);

export type RelationPatch = {
  // A label, color or column of null clears it.
  label?: string | null;
  color?: string | null;
  fromColumn?: string | null;
  toColumn?: string | null;
  arrow?: ArrowDirection;
  dashed?: boolean;
};

function patched(edge: DslEdge, patch: RelationPatch): DslEdge {
  const { label, color, fromColumn, toColumn, arrow, dashed } = patch;
  const props = { ...edge.props };
  if (color !== undefined) {
    if (color) props.color = color;
    else delete props.color;
  }
  const column = (value: string | null | undefined, old?: string) =>
    value === undefined ? old : (value ?? undefined);
  return {
    ...edge,
    props,
    label: label === undefined ? edge.label : (label ?? undefined),
    fromColumn: column(fromColumn, edge.fromColumn),
    toColumn: column(toColumn, edge.toColumn),
    arrow: arrow ?? edge.arrow,
    dashed: dashed ?? edge.dashed,
  };
}

// Relationships are told apart by their order in the code, which is also
// the number in their canvas id.
export function updateRelation(
  source: string,
  index: number,
  patch: RelationPatch,
) {
  const { diagram } = parseEr(source);
  const target = diagram.edges[index];
  if (!target) return source;
  return apply(
    source,
    relationEdits(source, diagram, (e) =>
      e === target ? patched(e, patch) : e,
    ),
  );
}

export function removeRelation(source: string, index: number) {
  const { diagram } = parseEr(source);
  const target = diagram.edges[index];
  if (!target) return source;
  return apply(
    source,
    relationEdits(source, diagram, (e) => (e === target ? null : e)),
  );
}
