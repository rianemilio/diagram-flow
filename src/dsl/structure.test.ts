import { describe, expect, it } from "vitest";
import type { AppEdge, AppNode } from "../types/diagram";
import { withEdgeData } from "../utils/edgeStyle";
import { keepPlacement, structureKey } from "./structure";

const node = (id: string, label: string, x = 0, parentId?: string): AppNode => ({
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
    const a = { nodes: [node("a", "A", 0), node("b", "B", 0)], edges: [edge("a", "b")] };
    const b = { nodes: [node("b", "Bee", 90), node("a", "A", 50)], edges: [edge("a", "b")] };
    expect(structureKey(a)).toBe(structureKey(b));
  });

  it("changes with nesting or connections", () => {
    const base = { nodes: [node("a", "A"), node("b", "B")], edges: [] };
    const nested = { nodes: [node("a", "A"), node("b", "B", 0, "a")], edges: [] };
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
