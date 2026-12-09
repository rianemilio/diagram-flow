import type {
  Direction,
  DslEdge,
  DslError,
  DslNode,
  DslProps,
  DslLegend,
  ParseResult,
} from "./types";
import {
  indexOfTopLevel,
  splitOperators,
  splitTopLevel,
  stripComment,
} from "./scan";
import { parseNameAndProps, splitTrailingProps, unquote } from "./props";
import { ARROWS } from "./arrows";
import { parseLegendItem, parseLegendStart } from "./legend";
import { DEFAULT_STYLE, applyStyle, isStyleKeyword } from "./style";
import { SHAPES, isShape } from "../utils/shapes";

// Eraser's diagram-level statements; the ones not supported yet are ignored.
const KEYWORDS = new Set([
  "title",
  "direction",
  "connectorstyle",
  "colormode",
  "stylemode",
  "typeface",
  "textsize",
  "layout",
  "wrap",
]);
const DIRECTIONS = new Set<Direction>(["right", "down", "left", "up"]);
const CONNECTOR_STYLES = new Set(["elbow", "straight", "arc"]);

export function parse(source: string): ParseResult {
  const nodes = new Map<string, DslNode>();
  const edges: DslEdge[] = [];
  const errors: DslError[] = [];
  const groups: { name: string; line: number }[] = [];
  let title: string | undefined;
  let direction: Direction = "right";
  let connectorStyle: string | undefined;
  const style = { ...DEFAULT_STYLE };
  let legend: DslLegend | undefined;
  // Line of the legend block being read, if one is open.
  let legendLine: number | undefined;
  let line = 0;

  const fail = (message: string) => errors.push({ line, message });
  const currentGroup = () => groups.at(-1)?.name;

  const checkShape = ({ shape }: DslProps) => {
    if (shape !== undefined && !isShape(shape))
      fail(
        `Unknown shape "${shape}": use ${Object.keys(SHAPES).join(", ")}`,
      );
  };

  const declare = (name: string, props: DslProps, isGroup: boolean) => {
    checkShape(props);
    const existing = nodes.get(name);
    if (existing && !existing.implicit)
      return fail(`"${name}" is already defined`);
    nodes.set(name, {
      name,
      props: { ...existing?.props, ...props },
      isGroup,
      parent: currentGroup(),
      implicit: false,
    });
  };

  // A name used in a connection: created where it is first mentioned.
  const reference = (name: string, props: DslProps) => {
    checkShape(props);
    const existing = nodes.get(name);
    if (existing) existing.props = { ...existing.props, ...props };
    else
      nodes.set(name, {
        name,
        props,
        isGroup: false,
        parent: currentGroup(),
        implicit: true,
      });
  };

  const directive = (keyword: string, value: string) => {
    if (isStyleKeyword(keyword)) {
      const error = applyStyle(style, keyword, value);
      if (error) fail(error);
    }
    if (keyword === "title") title = unquote(value);
    if (keyword === "direction") {
      if (DIRECTIONS.has(value as Direction)) direction = value as Direction;
      else fail(`Unknown direction "${value}": use right, down, left or up`);
    }
    if (keyword === "connectorstyle") {
      if (CONNECTOR_STYLES.has(value)) connectorStyle = value;
      else
        fail(`Unknown connectorStyle "${value}": use elbow, straight or arc`);
    }
  };

  const connection = (
    segments: string[],
    operators: string[],
    labelPart?: string,
  ) => {
    const ends = segments.map((segment) =>
      splitTopLevel(segment, ",").map(parseNameAndProps),
    );
    if (ends.some((list) => list.some((end) => !end.name)))
      return fail("A connection is missing a name on one side");
    ends.flat().forEach(({ name, props }) => reference(name, props));

    const { head, props } = splitTrailingProps(labelPart ?? "");
    const edgeProps =
      connectorStyle && !props.connectorStyle
        ? { ...props, connectorStyle }
        : props;
    const label = unquote(head) || undefined;
    operators.forEach((op, k) => {
      for (const from of ends[k])
        for (const to of ends[k + 1])
          edges.push({
            from: from.name,
            to: to.name,
            ...ARROWS[op],
            label,
            props: edgeProps,
          });
    });
  };

  const legendStatement = (text: string) => {
    if (text === "}") {
      legendLine = undefined;
      return;
    }
    const { value, error } = parseLegendItem(text);
    if (error) fail(error);
    if (value) legend?.items.push(value);
  };

  const openLegend = (opened: { value?: DslLegend; error?: string }) => {
    if (legend) fail("Only one legend is allowed");
    if (opened.error) fail(opened.error);
    // Even a bad legend opens a block, so its items are not read as nodes.
    legend ??= opened.value;
    legendLine = line;
  };

  const statement = (text: string) => {
    if (legendLine !== undefined) return legendStatement(text);
    const opened = parseLegendStart(text);
    if (opened) return openLegend(opened);
    if (text === "}") {
      if (!groups.pop()) fail('Unexpected "}" with no open group');
      return;
    }
    const colon = indexOfTopLevel(text, ":");
    const left = colon === -1 ? text : text.slice(0, colon);
    const { segments, operators } = splitOperators(left);
    if (operators.length > 0)
      return connection(
        segments,
        operators,
        colon === -1 ? undefined : text.slice(colon + 1),
      );

    const [keyword, ...rest] = text.split(/\s+/);
    if (KEYWORDS.has(keyword.toLowerCase()) && colon === -1)
      return directive(keyword.toLowerCase(), rest.join(" "));
    if (colon !== -1)
      return fail('Unexpected ":": only connections take a label');

    const closesToo = text.endsWith("{}");
    if (text.endsWith("{")) {
      const { name, props } = parseNameAndProps(text.slice(0, -1));
      if (!name) return fail("A group needs a name before {");
      declare(name, props, true);
      groups.push({ name, line });
      return;
    }
    if (closesToo) {
      const { name, props } = parseNameAndProps(text.slice(0, -2));
      return name
        ? declare(name, props, true)
        : fail("A group needs a name before {");
    }
    const { name, props } = parseNameAndProps(text);
    if (!name) return fail("Expected a name");
    declare(name, props, false);
  };

  source.split("\n").forEach((raw, index) => {
    line = index + 1;
    const text = stripComment(raw).trim();
    if (text) statement(text);
  });

  for (const group of groups)
    errors.push({
      line: group.line,
      message: `Group "${group.name}" is never closed`,
    });

  if (legendLine !== undefined)
    errors.push({ line: legendLine, message: "The legend is never closed" });

  return {
    diagram: {
      title,
      legend,
      style,
      direction,
      nodes: [...nodes.values()],
      edges,
    },
    errors,
  };
}
