import type { SeqNode } from "../../types/sequence";
import { iconFromCode } from "../../utils/genericIcons";
import { colorToHex } from "../colors";
import {
  ACTOR_HEIGHT,
  SELF_LOOP,
  actorLabel,
  actorWidth,
  columnCenters,
  textWidth,
} from "./columns";
import type { SeqBlock, SeqDiagram, SeqItem, SeqMessage } from "./types";

const FIRST_ROW = ACTOR_HEIGHT + 32;
// Where a message's arrow runs inside its row, under the label.
export const ARROW_Y = 28;
const MESSAGE_HEIGHT = 40;
const SELF_HEIGHT = 56;
const BLOCK_HEADER = 32;
const SECTION_GAP = 28;
const BLOCK_END = 12;
const BAR_WIDTH = 10;
// Nested blocks sit a little inside their parent.
const BLOCK_PADDING = 36;
const NESTING_STEP = 8;

const hex = (color?: string) => (color ? colorToHex(color) : undefined);

type Walk = {
  y: number;
  nodes: SeqNode[];
  center: (name: string) => number;
  // Start y of each open activation, innermost last, by actor.
  open: Map<string, number[]>;
  count: number;
  autoNumber: boolean;
};

const openBars = (walk: Walk, actor: string) =>
  walk.open.get(actor)?.length ?? 0;

function placeMessage(walk: Walk, m: SeqMessage) {
  const number = walk.autoNumber ? `${++walk.count}. ` : "";
  const label = m.label || number ? `${number}${m.label ?? ""}` : undefined;
  const from = walk.center(m.from);
  const self = m.from === m.to;
  // Arrows start and end on the edge of an open activation bar.
  const dir = walk.center(m.to) >= from ? 1 : -1;
  const x1 = from + (openBars(walk, m.from) > 0 ? (dir * BAR_WIDTH) / 2 : 0);
  const x2 = self
    ? x1 + SELF_LOOP
    : walk.center(m.to) -
      (openBars(walk, m.to) > 0 ? (dir * BAR_WIDTH) / 2 : 0);
  walk.nodes.push({
    id: `seq:msg:${m.line}`,
    type: "seqMessage",
    position: { x: Math.min(x1, x2), y: walk.y },
    data: {
      line: m.line,
      label,
      text: m.label,
      arrow: m.arrow,
      dashed: m.dashed,
      color: hex(m.props.color),
      width: Math.abs(x2 - x1),
      reversed: x2 < x1,
      self,
    },
  });
  walk.y += self ? SELF_HEIGHT : MESSAGE_HEIGHT;
}

function closeBar(walk: Walk, actor: string, end: number) {
  const stack = walk.open.get(actor);
  const start = stack?.pop();
  if (start === undefined) return;
  walk.nodes.push({
    id: `seq:bar:${actor}:${start}`,
    type: "seqActivation",
    position: {
      x: walk.center(actor) - BAR_WIDTH / 2 + stack!.length * 4,
      y: start,
    },
    data: { height: Math.max(12, end - start) },
    selectable: false,
    draggable: false,
  });
}

// The actors a block's contents touch, to size it to their columns.
function actorsIn(items: SeqItem[]): string[] {
  return items.flatMap((item) => {
    if (item.kind === "message") return [item.from, item.to];
    if (item.kind === "block")
      return item.sections.flatMap((s) => actorsIn(s.items));
    return [item.actor];
  });
}

function placeBlock(walk: Walk, block: SeqBlock, depth: number) {
  const top = walk.y;
  const sections: { label?: string; top: number }[] = [];
  // A section's label sits at its top: the block header for the first,
  // a dashed divider for the others.
  block.sections.forEach((section, i) => {
    sections.push({ label: section.label, top: walk.y - top });
    walk.y += i === 0 ? BLOCK_HEADER : SECTION_GAP;
    walkItems(walk, section.items, depth + 1);
  });
  walk.y += BLOCK_END;

  const names = actorsIn(block.sections.flatMap((s) => s.items));
  const xs = names.length > 0 ? names.map(walk.center) : [0];
  const pad = Math.max(12, BLOCK_PADDING - depth * NESTING_STEP);
  const left = Math.min(...xs) - pad;
  const right = Math.max(...xs) + pad + labelRoom(block);
  walk.nodes.push({
    id: `seq:block:${block.line}`,
    type: "seqBlock",
    position: { x: left, y: top },
    // Above lifelines and bars so its labels stay readable; it takes no
    // clicks, so the messages inside remain selectable.
    zIndex: 1,
    selectable: false,
    draggable: false,
    data: {
      type: block.type,
      width: right - left,
      height: walk.y - top,
      color: hex(block.sections[0].color),
      sections,
    },
  });
  walk.y += 8;
}

// A block around one column still needs room for its section labels.
const labelRoom = (block: SeqBlock) =>
  Math.max(0, ...block.sections.map((s) => textWidth(s.label) + 80)) / 2;

function walkItems(walk: Walk, items: SeqItem[], depth: number) {
  for (const item of items) {
    if (item.kind === "message") placeMessage(walk, item);
    else if (item.kind === "block") placeBlock(walk, item, depth);
    else if (item.kind === "activate") {
      const stack = walk.open.get(item.actor) ?? [];
      // Just above the next arrow, which runs ARROW_Y into its row.
      stack.push(walk.y + ARROW_Y - 8);
      walk.open.set(item.actor, stack);
    } else closeBar(walk, item.actor, walk.y - 4);
  }
}

// Places every part of a sequence diagram: actor columns left to right,
// then messages and blocks top to bottom in the order of the code.
export function layoutSequence(diagram: SeqDiagram): SeqNode[] {
  const centers = columnCenters(diagram.actors, diagram.items);
  const walk: Walk = {
    y: FIRST_ROW,
    nodes: [],
    center: (name) => centers.get(name) ?? 0,
    open: new Map(),
    count: 0,
    autoNumber: diagram.autoNumber,
  };
  walkItems(walk, diagram.items, 0);
  const bottom = walk.y + 16;
  for (const [actor, stack] of walk.open)
    while (stack.length > 0) closeBar(walk, actor, bottom - 8);

  const actors = diagram.actors.flatMap((a): SeqNode[] => {
    const width = actorWidth(a);
    const x = centers.get(a.name)!;
    return [
      {
        id: `seq:life:${a.name}`,
        type: "seqLifeline",
        position: { x: x - 1, y: ACTOR_HEIGHT },
        data: { height: bottom - ACTOR_HEIGHT },
        selectable: false,
        draggable: false,
      },
      {
        id: `seq:actor:${a.name}`,
        type: "seqActor",
        position: { x: x - width / 2, y: 0 },
        data: {
          name: a.name,
          label: actorLabel(a),
          icon: a.props.icon ? iconFromCode(a.props.icon) : "",
          color: hex(a.props.color),
          width,
        },
      },
    ];
  });
  return [...actors, ...walk.nodes];
}
