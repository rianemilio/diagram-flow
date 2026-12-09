import type { SeqActor, SeqItem, SeqMessage } from "./types";

// Rough width of a 12px label; it only spaces the columns out.
export const textWidth = (text = "") => text.length * 7;

export const ACTOR_HEIGHT = 40;
const MIN_GAP = 160;
const LABEL_PADDING = 48;
// How far a message to oneself loops out before its label.
export const SELF_LOOP = 36;

export const actorLabel = (actor: SeqActor) =>
  actor.props.label ?? actor.name;

export const actorWidth = (actor: SeqActor) =>
  Math.max(100, textWidth(actorLabel(actor)) + (actor.props.icon ? 56 : 32));

export function messagesOf(items: SeqItem[]): SeqMessage[] {
  return items.flatMap((item) => {
    if (item.kind === "message") return [item];
    if (item.kind === "block")
      return item.sections.flatMap((s) => messagesOf(s.items));
    return [];
  });
}

// Grows the gaps between columns i..j-1 so they add up to at least need.
function widen(gaps: number[], i: number, j: number, need: number) {
  const span = gaps.slice(i, j).reduce((a, b) => a + b, 0);
  if (span >= need) return;
  const extra = (need - span) / (j - i);
  for (let k = i; k < j; k++) gaps[k] += extra;
}

// The x of each actor's lifeline: columns sit far enough apart for the
// boxes and for every message label that spans them.
export function columnCenters(actors: SeqActor[], items: SeqItem[]) {
  const index = new Map(actors.map((a, i) => [a.name, i]));
  const widths = actors.map(actorWidth);
  const gaps = widths
    .slice(1)
    .map((w, k) => Math.max(MIN_GAP, (widths[k] + w) / 2 + 40));

  for (const m of messagesOf(items)) {
    const a = index.get(m.from)!;
    const b = index.get(m.to)!;
    const need = textWidth(m.label) + LABEL_PADDING;
    if (a !== b) widen(gaps, Math.min(a, b), Math.max(a, b), need);
    else if (a < gaps.length) widen(gaps, a, a + 1, need + SELF_LOOP);
  }

  const centers = new Map<string, number>();
  let x = widths[0] ? widths[0] / 2 : 0;
  actors.forEach((actor, i) => {
    centers.set(actor.name, x);
    x += gaps[i] ?? 0;
  });
  return centers;
}
