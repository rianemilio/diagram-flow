import { splitOperators, indexOfTopLevel, stripComment } from "../scan";
import { parseNameAndProps } from "../props";
import { BLOCK_TYPES, type BlockType, type SeqParseResult } from "./types";
import { actor, createState, fail, type SeqState } from "./state";
import {
  NEXT_SECTION,
  OPEN_BLOCK,
  closeBlock,
  nextSection,
  openBlock,
} from "./blocks";
import { keyword, message } from "./statements";

// A line that is neither a block nor a message: a keyword statement or an
// actor declaration.
function other(state: SeqState, text: string, hasColon: boolean) {
  const [word, ...rest] = text.split(/\s+/);
  if (!hasColon && keyword(state, word.toLowerCase(), rest.join(" "))) return;
  if (hasColon)
    return fail(state, 'Unexpected ":": only messages take a label');
  if (text.endsWith("{"))
    return fail(state, `Unknown block: use ${BLOCK_TYPES.join(", ")}`);
  const { name, props } = parseNameAndProps(text);
  if (!name) return fail(state, "Expected an actor name");
  actor(state, name, props, true);
}

// Sends one line to the reader for its kind of statement.
function statement(state: SeqState, text: string) {
  if (text === "}") return closeBlock(state);
  const next = NEXT_SECTION.exec(text);
  if (next) return nextSection(state, next[1].toLowerCase(), next[2]);
  const block = OPEN_BLOCK.exec(text);
  if (block)
    return openBlock(state, block[1].toLowerCase() as BlockType, block[2]);

  const colon = indexOfTopLevel(text, ":");
  const left = colon === -1 ? text : text.slice(0, colon);
  const { segments, operators } = splitOperators(left);
  if (operators.length > 1)
    return fail(state, "A message connects exactly two actors");
  if (operators.length === 1)
    return message(
      state,
      segments,
      operators[0],
      colon === -1 ? undefined : text.slice(colon + 1),
    );
  other(state, text, colon !== -1);
}

// Reads Eraser's sequence diagram code: actors, messages, activations and
// loop / alt / opt / par / break blocks.
export function parseSequence(source: string): SeqParseResult {
  const state = createState();
  source.split("\n").forEach((raw, index) => {
    state.line = index + 1;
    const text = stripComment(raw).trim();
    if (text) statement(state, text);
  });
  for (const { block } of state.open)
    state.errors.push({
      line: block.line,
      message: `The ${block.type} block is never closed`,
    });

  const { title, style, autoNumber, actors, items, errors } = state;
  return {
    diagram: { title, style, autoNumber, actors: [...actors.values()], items },
    errors,
  };
}
