import type { Rect } from "../utils/geometry";
import { nodeId, zoneTab } from "./elkGraph";
import type { DslDiagram } from "./types";

// A zone as loops see it: shrunk by half its 24px padding, so a loop that
// clears it by the usual gap runs between it and the zone around it,
// not along either border.
const HALF_PADDING = 12;
const inset = (r: Rect): Rect => ({
  x: r.x + HALF_PADDING,
  y: r.y + HALF_PADDING,
  width: r.width - 2 * HALF_PADDING,
  height: r.height - 2 * HALF_PADDING,
});

export type EdgeObstacles = {
  // In the way of any route: nodes, zone name tabs, and zones holding
  // neither end.
  blocking: Rect[];
  // Zones holding one end only: a route leaves them, but a loop goes
  // around rather than along their border.
  exits: Rect[];
};

// What each connection's route must keep clear of, by its two ends.
export function obstaclesFor(diagram: DslDiagram, rects: Map<string, Rect>) {
  const byName = new Map(diagram.nodes.map((n) => [n.name, n]));
  const zonesOf = (name: string) => {
    const zones = new Set<string>();
    for (let p = byName.get(name)?.parent; p; p = byName.get(p)?.parent)
      zones.add(p);
    return zones;
  };
  const placed = diagram.nodes.flatMap((n) => {
    const rect = rects.get(nodeId(n.name));
    return rect ? [{ node: n, rect }] : [];
  });
  const fixed = placed.map(({ node, rect }) =>
    node.isGroup ? zoneTab(rect, node) : rect,
  );
  const groups = placed.filter(({ node }) => node.isGroup);

  return (from: string, to: string): EdgeObstacles => {
    const [a, b] = [zonesOf(from), zonesOf(to)];
    const holding = (name: string) => Number(a.has(name)) + Number(b.has(name));
    const zones = (count: number) =>
      groups
        .filter(({ node }) => holding(node.name) === count)
        .map(({ rect }) => inset(rect));
    return { blocking: [...fixed, ...zones(0)], exits: zones(1) };
  };
}
