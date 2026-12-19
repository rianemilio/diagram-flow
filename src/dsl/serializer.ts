import type {
  AppEdge,
  AppNode,
  DiagramEdgeData,
  DiagramStyle,
} from "../types/diagram";
import { DEFAULT_EDGE_DATA } from "../utils/edgeStyle";
import { colorToName } from "./colors";
import { iconToCode } from "../utils/genericIcons";
import { DEFAULT_STYLE, styleLines } from "./style";
import { operatorFor } from "./arrows";

const KEYWORD_START =
  /^(title|legend|direction|connectorstyle|colormode|stylemode|typeface|textsize|layout|wrap)\b/i;

// Names with reserved characters, or read as a statement, must be quoted.
// The parser has no escapes, so inner double quotes become single ones.
export function quoteName(name: string) {
  const needsQuotes =
    /[,:;"[\]{}<>]|\/\/|\s--?\s|^\s|\s$/.test(name) || KEYWORD_START.test(name);
  return needsQuotes ? `"${name.replace(/"/g, "'")}"` : name;
}

export const formatProps = (props: [string, string | undefined][]) => {
  const set = props.filter(([, v]) => v);
  if (set.length === 0) return "";
  const body = set.map(([k, v]) =>
    /[,:\]"]/.test(v!) ? `${k}: "${v!.replace(/"/g, "'")}"` : `${k}: ${v}`,
  );
  return ` [${body.join(", ")}]`;
};

// Labels may repeat on the canvas, but names in code must be unique.
function uniqueNames(nodes: AppNode[]) {
  const used = new Set<string>();
  const names = new Map<string, string>();
  for (const node of nodes) {
    const base = node.data.label.trim() || node.type;
    let name = base;
    for (let n = 2; used.has(name); n++) name = `${base} ${n}`;
    used.add(name);
    names.set(node.id, name);
  }
  return names;
}

// What sets the node apart besides its name.
function contentProps(node: AppNode): [string, string | undefined][] {
  switch (node.type) {
    case "zone":
      return [["color", colorToName(node.data.color)]];
    case "service":
      return [
        ["icon", node.data.icon ? iconToCode(node.data.icon) : undefined],
      ];
    case "shape":
      return [
        ["shape", node.data.shape],
        ["color", node.data.color && colorToName(node.data.color)],
      ];
    // Tables only exist in ER diagrams, which are written as code from
    // the start and never go through this serializer.
    case "table":
      return [["color", node.data.color && colorToName(node.data.color)]];
  }
}

function edgeLine(edge: AppEdge, names: Map<string, string>) {
  const data: DiagramEdgeData = edge.data ?? DEFAULT_EDGE_DATA;
  const op = operatorFor(data);
  const ends = `${quoteName(names.get(edge.source)!)} ${op} ${quoteName(names.get(edge.target)!)}`;
  const props = formatProps([
    ["color", data.color && colorToName(data.color)],
    ["connectorStyle", data.path === "elbow" ? undefined : data.path],
  ]);
  if (!data.label && !props) return ends;
  const label = data.label ? quoteName(data.label) : "";
  return `${ends}: ${`${label}${props}`.trim()}`;
}

export function toDsl(
  nodes: AppNode[],
  edges: AppEdge[],
  style: DiagramStyle = DEFAULT_STYLE,
): string {
  const names = uniqueNames(nodes);
  const lines: string[] = styleLines(style);
  if (lines.length > 0) lines.push("");

  const write = (node: AppNode, depth: number) => {
    const name = names.get(node.id)!;
    const indent = "  ".repeat(depth);
    const props = formatProps([
      ["label", name === node.data.label ? undefined : node.data.label],
      ...contentProps(node),
    ]);
    if (node.type !== "zone")
      return lines.push(`${indent}${quoteName(name)}${props}`);
    lines.push(`${indent}${quoteName(name)}${props} {`);
    nodes
      .filter((n) => n.parentId === node.id)
      .forEach((c) => write(c, depth + 1));
    lines.push(`${indent}}`);
  };

  const ids = new Set(nodes.map((n) => n.id));
  nodes
    .filter((n) => !n.parentId || !ids.has(n.parentId))
    .forEach((n) => write(n, 0));

  const connected = edges.filter(
    (e) => names.has(e.source) && names.has(e.target),
  );
  if (connected.length > 0 && lines.length > 0) lines.push("");
  connected.forEach((edge) => lines.push(edgeLine(edge, names)));
  return lines.join("\n");
}
