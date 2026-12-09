import { parseNameAndProps, splitTrailingProps, unquote } from "../props";
import { ARROWS } from "../arrows";
import { applyStyle, isStyleKeyword } from "../style";
import { actor, add, fail, type SeqState } from "./state";

// `A > B: label [props]`, between exactly two actors.
export function message(
  state: SeqState,
  segments: string[],
  op: string,
  labelPart?: string,
) {
  const [from, to] = segments.map(parseNameAndProps);
  if (!from.name || !to.name)
    return fail(state, "A message is missing an actor on one side");
  actor(state, from.name, from.props);
  actor(state, to.name, to.props);
  const { head, props } = splitTrailingProps(labelPart ?? "");
  add(state, {
    kind: "message",
    from: from.name,
    to: to.name,
    ...ARROWS[op],
    label: unquote(head) || undefined,
    props,
    line: state.line,
  });
}

function activation(
  state: SeqState,
  word: "activate" | "deactivate",
  value: string,
) {
  const name = unquote(value);
  if (!name) return fail(state, `"${word}" needs an actor name`);
  actor(state, name, {});
  add(state, { kind: word, actor: name, line: state.line });
}

// A statement led by a keyword; false when the word is not one.
export function keyword(state: SeqState, word: string, value: string) {
  if (isStyleKeyword(word)) {
    const error = applyStyle(state.style, word, value);
    if (error) fail(state, error);
  } else if (word === "title") state.title = unquote(value);
  else if (word === "autonumber") state.autoNumber = value !== "off";
  else if (word === "activate" || word === "deactivate")
    activation(state, word, value);
  else return false;
  return true;
}
