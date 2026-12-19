import type { ParseResult } from "./types";
import { indexOfTopLevel, splitOperators, stripComment } from "./scan";
import { parseLegendStart } from "./legend";
import { createState, fail, type ParseState } from "./parseState";
import { closeGroup, declaration } from "./parseNodes";
import {
  KEYWORDS,
  connection,
  directive,
  legendStatement,
  openLegend,
} from "./parseStatements";

// Sends one line to the reader for its kind of statement.
export function statement(state: ParseState, text: string) {
  if (state.legendLine !== undefined) return legendStatement(state, text);
  const opened = parseLegendStart(text);
  if (opened) return openLegend(state, opened);
  if (text === "}") return closeGroup(state);

  const colon = indexOfTopLevel(text, ":");
  const left = colon === -1 ? text : text.slice(0, colon);
  const { segments, operators } = splitOperators(left);
  if (operators.length > 0)
    return connection(
      state,
      segments,
      operators,
      colon === -1 ? undefined : text.slice(colon + 1),
    );

  const [keyword, ...rest] = text.split(/\s+/);
  if (KEYWORDS.has(keyword.toLowerCase()) && colon === -1)
    return directive(state, keyword.toLowerCase(), rest.join(" "));
  if (colon !== -1)
    return fail(state, 'Unexpected ":": only connections take a label');
  declaration(state, text);
}

// Blocks still open when the code ends, reported where they start.
function unclosed(state: ParseState) {
  for (const group of state.groups)
    state.errors.push({
      line: group.line,
      message: `Group "${group.name}" is never closed`,
    });
  if (state.legendLine !== undefined)
    state.errors.push({
      line: state.legendLine,
      message: "The legend is never closed",
    });
}

// Closes the reading: reports what was left open, then hands over the result.
export function finish(state: ParseState): ParseResult {
  unclosed(state);
  const { title, legend, style, direction, nodes, edges, errors } = state;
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

// Reads Eraser-style architecture and flowchart code.
export function parse(source: string): ParseResult {
  const state = createState();
  source.split("\n").forEach((raw, index) => {
    state.line = index + 1;
    const text = stripComment(raw).trim();
    if (text) statement(state, text);
  });
  return finish(state);
}
