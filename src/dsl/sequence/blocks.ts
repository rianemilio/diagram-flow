import { splitTrailingProps } from "../props";
import { add, fail, type SeqState } from "./state";
import {
  BLOCK_TYPES,
  type BlockType,
  type SeqBlock,
  type SeqSection,
} from "./types";

export const OPEN_BLOCK = new RegExp(
  `^(${BLOCK_TYPES.join("|")})\\b(.*)\\{$`,
  "i",
);
export const NEXT_SECTION = /^\}\s*(else|and)\b(.*)\{$/i;
// The word that starts each later section of a block, if it has any.
const SECTION_WORD: Partial<Record<BlockType, string>> = {
  alt: "else",
  par: "and",
};

// A section from the text after its keyword: just `[label, color]`.
function section(state: SeqState, rest: string): SeqSection {
  const { head, props } = splitTrailingProps(rest);
  if (head) fail(state, `Unexpected "${head}": put the label in [label: ...]`);
  return {
    label: props.label,
    color: props.color,
    items: [],
    line: state.line,
  };
}

export function openBlock(state: SeqState, type: BlockType, rest: string) {
  const block: SeqBlock = {
    kind: "block",
    type,
    sections: [section(state, rest)],
    line: state.line,
  };
  add(state, block);
  state.open.push({ block, section: block.sections[0] });
}

// `} else [...] {` or `} and [...] {`: the open block's next section.
export function nextSection(state: SeqState, word: string, rest: string) {
  const top = state.open.pop();
  if (!top) return fail(state, `Unexpected "} ${word}" with no open block`);
  if (SECTION_WORD[top.block.type] !== word)
    fail(state, `"${word}" does not belong in a ${top.block.type} block`);
  const next = section(state, rest);
  top.block.sections.push(next);
  state.open.push({ block: top.block, section: next });
}

export function closeBlock(state: SeqState) {
  if (!state.open.pop()) fail(state, 'Unexpected "}" with no open block');
}
