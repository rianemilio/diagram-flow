import type { DslProps } from "./types";
import { parseNameAndProps } from "./props";
import { SHAPES, isShape } from "../utils/shapes";
import { fail, type ParseState } from "./parseState";

const currentGroup = (state: ParseState) => state.groups.at(-1)?.name;

function checkShape(state: ParseState, { shape }: DslProps) {
  if (shape !== undefined && !isShape(shape))
    fail(
      state,
      `Unknown shape "${shape}": use ${Object.keys(SHAPES).join(", ")}`,
    );
}

function declare(
  state: ParseState,
  name: string,
  props: DslProps,
  isGroup: boolean,
) {
  checkShape(state, props);
  const existing = state.nodes.get(name);
  if (existing && !existing.implicit)
    return fail(state, `"${name}" is already defined`);
  state.nodes.set(name, {
    name,
    props: { ...existing?.props, ...props },
    isGroup,
    parent: currentGroup(state),
    implicit: false,
  });
}

// A name used in a connection: created where it is first mentioned.
export function reference(state: ParseState, name: string, props: DslProps) {
  checkShape(state, props);
  const existing = state.nodes.get(name);
  if (existing) existing.props = { ...existing.props, ...props };
  else
    state.nodes.set(name, {
      name,
      props,
      isGroup: false,
      parent: currentGroup(state),
      implicit: true,
    });
}

export function closeGroup(state: ParseState) {
  if (!state.groups.pop()) fail(state, 'Unexpected "}" with no open group');
}

// `Name [props]`, `Group [props] {` or an empty `Group {}`.
export function declaration(state: ParseState, text: string) {
  const opens = text.endsWith("{");
  const empty = text.endsWith("{}");
  const head = opens ? text.slice(0, -1) : empty ? text.slice(0, -2) : text;
  const { name, props } = parseNameAndProps(head);
  if (!name)
    return fail(
      state,
      opens || empty ? "A group needs a name before {" : "Expected a name",
    );
  declare(state, name, props, opens || empty);
  if (opens) state.groups.push({ name, line: state.line });
}
