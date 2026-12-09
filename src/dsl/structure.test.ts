import { describe, expect, it } from "vitest";
import type { AppEdge, AppNode } from "../types/diagram";
import { withEdgeData } from "../utils/edgeStyle";
import {
  keepPlacement,
  keepUserPlacement,
  memoOf,
  structureKey,
} from "./structure";

const node = (
  id: string,
  label: string,
  x = 0,
  parentId?: string,
): AppNode => ({
  id,
  type: "service",
  position: { x, y: 0 },
  parentId,
  data: { label, icon: "" },
});
const edge = (source: string, target: string): AppEdge =>
  withEdgeData({ id: `${source}-${target}`, source, target });

describe("structureKey", () => {
  it("ignores labels, positions and node order", () => {
    const a = {
      nodes: [node("a", "A", 0), node("b", "B", 0)],
      edges: [edge("a", "b")],
    };
    const b = {
      nodes: [node("b", "Bee", 90), node("a", "A", 50)],
      edges: [edge("a", "b")],
    };
    expect(structureKey(a)).toBe(structureKey(b));
  });

  it("changes with nesting or connections", () => {
    const base = { nodes: [node("a", "A"), node("b", "B")], edges: [] };
    const nested = {
      nodes: [node("a", "A"), node("b", "B", 0, "a")],
      edges: [],
    };
    const connected = { ...base, edges: [edge("a", "b")] };
    expect(structureKey(nested)).not.toBe(structureKey(base));
    expect(structureKey(connected)).not.toBe(structureKey(base));
  });
});

describe("keepPlacement", () => {
  it("keeps positions and selection but takes the new content", () => {
    const current = {
      nodes: [{ ...node("a", "A", 300), selected: true }],
      edges: [],
    };
    const next = { nodes: [node("a", "Renamed", 10)], edges: [] };
    const [kept] = keepPlacement(current, next).nodes;
    expect(kept.position.x).toBe(300);
    expect(kept.selected).toBe(true);
    expect(kept.data.label).toBe("Renamed");
  });
});

describe("keepUserPlacement", () => {
  const auto = { nodes: [node("a", "A", 0), node("b", "B", 100)], edges: [] };
  const memo = memoOf(auto);

  it("keeps nodes the user moved and re-lays out the rest", () => {
    const current = {
      nodes: [node("a", "A", 500), node("b", "B", 100)],
      edges: [],
    };
    const next = {
      nodes: [node("a", "A", 10), node("b", "B", 110), node("c", "C", 210)],
      edges: [],
    };
    const xs = keepUserPlacement(current, memo, next).nodes.map(
      (n) => n.position.x,
    );
    expect(xs).toEqual([500, 110, 210]);
  });

  it("drops the placement of a node that moved to another group", () => {
    const current = {
      nodes: [node("a", "A", 500), node("b", "B", 100)],
      edges: [],
    };
    const next = {
      nodes: [node("b", "B", 0), node("a", "A", 20, "b")],
      edges: [],
    };
    const [, a] = keepUserPlacement(current, memo, next).nodes;
    expect(a.position.x).toBe(20);
  });

  it("never shrinks a resized group below its new layout size", () => {
    const zone = (width: number, height: number): AppNode => ({
      id: "z",
      type: "zone",
      position: { x: 0, y: 0 },
      style: { width, height },
      data: { label: "Z", color: "#fff" },
    });
    const zoneMemo = memoOf({ nodes: [zone(300, 200)], edges: [] });
    const current = {
      nodes: [{ ...zone(300, 200), width: 400, height: 150 }],
      edges: [],
    };
    const next = { nodes: [zone(300, 260)], edges: [] };
    const [z] = keepUserPlacement(current, zoneMemo, next).nodes;
    expect(z.style).toMatchObject({ width: 400, height: 260 });
    expect(z.width).toBeUndefined();
  });
});
