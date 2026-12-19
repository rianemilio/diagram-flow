import type { Direction, DslLegend } from "./types";
import { splitTopLevel } from "./scan";
import { parseNameAndProps, splitTrailingProps, unquote } from "./props";
import { ARROWS } from "./arrows";
import { parseLegendItem } from "./legend";
import { applyStyle, isStyleKeyword } from "./style";
import { fail, type ParseState } from "./parseState";
import { reference } from "./parseNodes";

// Eraser's diagram-level statements; the ones not supported yet are ignored.
export const KEYWORDS = new Set([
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

// A diagram-level statement such as `direction down`.
export function directive(state: ParseState, keyword: string, value: string) {
  if (isStyleKeyword(keyword)) {
    const error = applyStyle(state.style, keyword, value);
    if (error) fail(state, error);
  }
  if (keyword === "title") state.title = unquote(value);
  if (keyword === "direction") {
    if (DIRECTIONS.has(value as Direction))
      state.direction = value as Direction;
    else
      fail(state, `Unknown direction "${value}": use right, down, left or up`);
  }
  if (keyword === "connectorstyle") {
    if (CONNECTOR_STYLES.has(value)) state.connectorStyle = value;
    else
      fail(
        state,
        `Unknown connectorStyle "${value}": use elbow, straight or arc`,
      );
  }
}

// "users.team_id" -> the table "users" and its column "team_id".
function splitColumn<T extends { name: string }>(end: T, enabled = false) {
  const dot = enabled ? end.name.lastIndexOf(".") : -1;
  if (dot === -1) return { ...end, column: undefined };
  return {
    ...end,
    name: end.name.slice(0, dot),
    column: end.name.slice(dot + 1) || undefined,
  };
}

// `A, B > C: label [props]`: every name on one side connects to every
// name on the next.
export function connection(
  state: ParseState,
  segments: string[],
  operators: string[],
  labelPart?: string,
) {
  const ends = segments.map((segment) =>
    splitTopLevel(segment, ",")
      .map(parseNameAndProps)
      .map((end) => splitColumn(end, state.columnRefs)),
  );
  if (ends.some((list) => list.some((end) => !end.name)))
    return fail(state, "A connection is missing a name on one side");
  ends.flat().forEach(({ name, props }) => reference(state, name, props));

  const { head, props } = splitTrailingProps(labelPart ?? "");
  const { connectorStyle } = state;
  const edgeProps =
    connectorStyle && !props.connectorStyle
      ? { ...props, connectorStyle }
      : props;
  const label = unquote(head) || undefined;
  operators.forEach((op, k) => {
    for (const from of ends[k])
      for (const to of ends[k + 1])
        state.edges.push({
          from: from.name,
          to: to.name,
          ...ARROWS[op],
          label,
          props: edgeProps,
          ...columnsOf(from, to),
        });
  });
}

const columnsOf = (from: { column?: string }, to: { column?: string }) => ({
  ...(from.column && { fromColumn: from.column }),
  ...(to.column && { toColumn: to.column }),
});

// A line inside an open legend block.
export function legendStatement(state: ParseState, text: string) {
  if (text === "}") {
    state.legendLine = undefined;
    return;
  }
  const { value, error } = parseLegendItem(text);
  if (error) fail(state, error);
  if (value) state.legend?.items.push(value);
}

export function openLegend(
  state: ParseState,
  opened: { value?: DslLegend; error?: string },
) {
  if (state.legend) fail(state, "Only one legend is allowed");
  if (opened.error) fail(state, opened.error);
  // Even a bad legend opens a block, so its items are not read as nodes.
  state.legend ??= opened.value;
  state.legendLine = state.line;
}
