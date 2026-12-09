import { indexOfTopLevel, splitOperators } from "../scan";
import { formatProps, quoteName } from "../serializer";
import { parseProps } from "../props";
import { ARROWS, operatorFor, type ConnectionStyle } from "../arrows";
import { parseSequence } from "./parser";
import type { SeqItem } from "./types";

// Canvas edits of a sequence diagram, done by rewriting its code: the code
// stays the only source of truth. Line numbers count from 1.

const indentOf = (text: string) => /^\s*/.exec(text)![0];

function flatItems(items: SeqItem[]): SeqItem[] {
  return items.flatMap((item) =>
    item.kind === "block"
      ? [item, ...item.sections.flatMap((s) => flatItems(s.items))]
      : [item],
  );
}

const withoutLines = (source: string, lines: Set<number>) =>
  source
    .split("\n")
    .filter((_, i) => !lines.has(i + 1))
    .join("\n");

const appendLine = (source: string, line: string) => {
  const body = source.trimEnd();
  return body ? `${body}\n${line}\n` : `${line}\n`;
};

export const appendMessage = (source: string, from: string, to: string) =>
  appendLine(source, `${quoteName(from)} > ${quoteName(to)}`);

// Splits "label [color: red]" into the label and the raw bracket text.
function splitRawProps(text: string) {
  const t = text.trim();
  const open = t.endsWith("]") ? t.lastIndexOf("[") : -1;
  return open === -1
    ? { head: t, raw: "" }
    : { head: t.slice(0, open).trim(), raw: t.slice(open) };
}

// A message line in parts, its label still as written (quotes and all).
type MessageLine = {
  indent: string;
  ends: [string, string];
  style: ConnectionStyle;
  label: string;
  props: Record<string, string>;
};

function splitMessage(text: string): MessageLine {
  const colon = indexOfTopLevel(text, ":");
  const left = colon === -1 ? text : text.slice(0, colon);
  const { segments, operators } = splitOperators(left);
  const { head, raw } = splitRawProps(
    colon === -1 ? "" : text.slice(colon + 1),
  );
  return {
    indent: indentOf(text),
    ends: [segments[0].trim(), segments[1].trim()],
    style: ARROWS[operators[0]],
    label: head,
    props: raw ? parseProps(raw.slice(1, -1)) : {},
  };
}

function joinMessage({ indent, ends, style, label, props }: MessageLine) {
  const tail = `${label}${formatProps(Object.entries(props))}`.trim();
  const left = `${indent}${ends[0]} ${operatorFor(style)} ${ends[1]}`;
  return tail ? `${left}: ${tail}` : left;
}

const editMessage = (
  source: string,
  line: number,
  change: (message: MessageLine) => MessageLine,
) => {
  const lines = source.split("\n");
  lines[line - 1] = joinMessage(change(splitMessage(lines[line - 1])));
  return lines.join("\n");
};

// Rewrites a message's label, keeping its arrow, props and indentation.
export const setMessageLabel = (source: string, line: number, label: string) =>
  editMessage(source, line, (m) => ({
    ...m,
    label: label && quoteName(label),
  }));

// Changes a message's arrow, line or color; a color of undefined clears it.
export const setMessageStyle = (
  source: string,
  line: number,
  patch: Partial<ConnectionStyle> & { color?: string },
) =>
  editMessage(source, line, (m) => {
    const props = { ...m.props };
    if ("color" in patch) {
      if (patch.color) props.color = patch.color;
      else delete props.color;
    }
    const { arrow = m.style.arrow, dashed = m.style.dashed } = patch;
    return { ...m, style: { arrow, dashed }, props };
  });

export const removeLines = (source: string, lines: number[]) =>
  withoutLines(source, new Set(lines));

// Removes an actor's declaration with every message and activation on it.
export function removeActor(source: string, name: string) {
  const { diagram } = parseSequence(source);
  const lines = new Set<number>();
  const declared = diagram.actors.find((a) => a.name === name)?.line;
  if (declared) lines.add(declared);
  for (const item of flatItems(diagram.items)) {
    if (item.kind === "message" && (item.from === name || item.to === name))
      lines.add(item.line);
    if (item.kind !== "message" && item.kind !== "block" && item.actor === name)
      lines.add(item.line);
  }
  return withoutLines(source, lines);
}

// Moves a line next to another one, taking on its indentation so it joins
// the same block section.
export function moveLine(
  source: string,
  line: number,
  target: number,
  after: boolean,
) {
  if (line === target) return source;
  const lines = source.split("\n");
  const moved = lines[line - 1].trim();
  const anchor = lines[target - 1];
  lines.splice(line - 1, 1);
  const at = target - 1 - (line < target ? 1 : 0) + (after ? 1 : 0);
  lines.splice(at, 0, indentOf(anchor) + moved);
  return lines.join("\n");
}

// Puts the columns in the given order by declaring every actor, in that
// order, before the first message.
export function reorderActors(source: string, names: string[]) {
  const { diagram } = parseSequence(source);
  const lines = source.split("\n");
  const byName = new Map(diagram.actors.map((a) => [a.name, a]));
  const declared = new Set(
    diagram.actors.flatMap((a) => (a.line ? [a.line] : [])),
  );
  const firstContent = Math.min(
    ...declared,
    ...diagram.items.map((i) => i.line),
  );
  const declarations = names.map((name) => {
    const line = byName.get(name)?.line;
    return line ? lines[line - 1].trim() : quoteName(name);
  });
  const out: string[] = [];
  lines.forEach((text, i) => {
    if (i + 1 === firstContent) out.push(...declarations);
    if (!declared.has(i + 1)) out.push(text);
  });
  if (!Number.isFinite(firstContent)) out.push(...declarations);
  return out.join("\n");
}

// Sets a diagram statement such as `typeface rough`, replacing the line
// that has it or adding one at the top.
export function setStatement(source: string, keyword: string, value: string) {
  const lines = source.split("\n");
  const pattern = new RegExp(`^\\s*${keyword}\\b`, "i");
  const index = lines.findIndex((text) => pattern.test(text));
  const statement = `${keyword} ${value}`;
  if (index === -1) return source ? `${statement}\n${source}` : statement;
  lines[index] = statement;
  return lines.join("\n");
}
