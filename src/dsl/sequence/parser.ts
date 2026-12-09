import type { DslError, DslProps } from "../types";
import { splitOperators, indexOfTopLevel, stripComment } from "../scan";
import { parseNameAndProps, splitTrailingProps, unquote } from "../props";
import { ARROWS } from "../arrows";
import { DEFAULT_STYLE, applyStyle, isStyleKeyword } from "../style";
import {
  BLOCK_TYPES,
  type BlockType,
  type SeqActor,
  type SeqBlock,
  type SeqItem,
  type SeqParseResult,
  type SeqSection,
} from "./types";

const OPEN_BLOCK = new RegExp(`^(${BLOCK_TYPES.join("|")})\\b(.*)\\{$`, "i");
const NEXT_SECTION = /^\}\s*(else|and)\b(.*)\{$/i;
// The word that starts each later section of a block, if it has any.
const SECTION_WORD: Partial<Record<BlockType, string>> = {
  alt: "else",
  par: "and",
};

// Reads Eraser's sequence diagram code: actors, messages, activations and
// loop / alt / opt / par / break blocks.
export function parseSequence(source: string): SeqParseResult {
  const actors = new Map<string, SeqActor>();
  const items: SeqItem[] = [];
  const errors: DslError[] = [];
  const open: { block: SeqBlock; section: SeqSection }[] = [];
  const style = { ...DEFAULT_STYLE };
  let title: string | undefined;
  let autoNumber = false;
  let line = 0;

  const fail = (message: string) => errors.push({ line, message });
  const add = (item: SeqItem) =>
    (open.at(-1)?.section.items ?? items).push(item);

  const actor = (name: string, props: DslProps, declared = false) => {
    const existing = actors.get(name);
    if (declared && existing?.line !== undefined)
      return fail(`"${name}" is already defined`);
    actors.set(name, {
      name,
      props: { ...existing?.props, ...props },
      line: declared ? line : existing?.line,
    });
  };

  const section = (rest: string): SeqSection => {
    const { head, props } = splitTrailingProps(rest);
    if (head) fail(`Unexpected "${head}": put the label in [label: ...]`);
    return { label: props.label, color: props.color, items: [], line };
  };

  const openBlock = (type: BlockType, rest: string) => {
    const block: SeqBlock = { kind: "block", type, sections: [], line };
    block.sections.push(section(rest));
    add(block);
    open.push({ block, section: block.sections[0] });
  };

  const nextSection = (word: string, rest: string) => {
    const top = open.pop();
    if (!top) return fail(`Unexpected "} ${word}" with no open block`);
    if (SECTION_WORD[top.block.type] !== word)
      fail(`"${word}" does not belong in a ${top.block.type} block`);
    const next = section(rest);
    top.block.sections.push(next);
    open.push({ block: top.block, section: next });
  };

  const message = (segments: string[], op: string, labelPart?: string) => {
    const [from, to] = segments.map(parseNameAndProps);
    if (!from.name || !to.name)
      return fail("A message is missing an actor on one side");
    actor(from.name, from.props);
    actor(to.name, to.props);
    const { head, props } = splitTrailingProps(labelPart ?? "");
    add({
      kind: "message",
      from: from.name,
      to: to.name,
      ...ARROWS[op],
      label: unquote(head) || undefined,
      props,
      line,
    });
  };

  const keyword = (word: string, value: string) => {
    if (isStyleKeyword(word)) {
      const error = applyStyle(style, word, value);
      if (error) fail(error);
      return true;
    }
    if (word === "title") title = unquote(value);
    else if (word === "autonumber") autoNumber = value !== "off";
    else if (word === "activate" || word === "deactivate") {
      const name = unquote(value);
      if (!name) fail(`"${word}" needs an actor name`);
      else {
        actor(name, {});
        add({ kind: word, actor: name, line });
      }
    } else return false;
    return true;
  };

  const statement = (text: string) => {
    if (text === "}") {
      if (!open.pop()) fail('Unexpected "}" with no open block');
      return;
    }
    const next = NEXT_SECTION.exec(text);
    if (next) return nextSection(next[1].toLowerCase(), next[2]);
    const block = OPEN_BLOCK.exec(text);
    if (block) return openBlock(block[1].toLowerCase() as BlockType, block[2]);

    const colon = indexOfTopLevel(text, ":");
    const left = colon === -1 ? text : text.slice(0, colon);
    const { segments, operators } = splitOperators(left);
    if (operators.length > 1)
      return fail("A message connects exactly two actors");
    if (operators.length === 1)
      return message(
        segments,
        operators[0],
        colon === -1 ? undefined : text.slice(colon + 1),
      );

    const [word, ...rest] = text.split(/\s+/);
    if (colon === -1 && keyword(word.toLowerCase(), rest.join(" "))) return;
    if (colon !== -1) return fail('Unexpected ":": only messages take a label');
    if (text.endsWith("{"))
      return fail(`Unknown block: use ${BLOCK_TYPES.join(", ")}`);
    const { name, props } = parseNameAndProps(text);
    if (!name) return fail("Expected an actor name");
    actor(name, props, true);
  };

  source.split("\n").forEach((raw, index) => {
    line = index + 1;
    const text = stripComment(raw).trim();
    if (text) statement(text);
  });

  for (const { block } of open)
    errors.push({
      line: block.line,
      message: `The ${block.type} block is never closed`,
    });

  return {
    diagram: { title, style, autoNumber, actors: [...actors.values()], items },
    errors,
  };
}
