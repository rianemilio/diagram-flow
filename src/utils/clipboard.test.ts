import { describe, expect, it } from "vitest";
import type { Edge, Node } from "@xyflow/react";
import { cloneFragment, extractSelection } from "./clipboard";

const node = (id: string, extra: Partial<Node> = {}): Node => ({
  id,
  position: { x: 0, y: 0 },
  data: {},
  ...extra,
});
const edge = (source: string, target: string): Edge => ({
  id: `${source}-${target}`,
  source,
  target,
});
const counter = () => {
  let i = 0;
  return () => `new${++i}`;
};

describe("extractSelection", () => {
  it("includes everything nested in a selected zone", () => {
    const nodes = [
      node("zone", { selected: true }),
      node("inner", { parentId: "zone" }),
      node("deep", { parentId: "inner" }),
      node("outside"),
    ];
    expect(extractSelection(nodes, []).nodes.map((n) => n.id)).toEqual([
      "zone",
      "inner",
      "deep",
    ]);
  });

  it("keeps only edges with both ends selected", () => {
    const nodes = [
      node("a", { selected: true }),
      node("b", { selected: true }),
      node("c"),
    ];
    const edges = [edge("a", "b"), edge("b", "c")];
    expect(extractSelection(nodes, edges).edges.map((e) => e.id)).toEqual([
      "a-b",
    ]);
  });
});

describe("cloneFragment", () => {
  it("gives fresh ids and rewires internal parents and edges", () => {
    const fragment = {
      nodes: [
        node("zone"),
        node("svc", { parentId: "zone", position: { x: 5, y: 5 } }),
      ],
      edges: [edge("zone", "svc")],
    };
    const clone = cloneFragment(fragment, new Set(), counter());

    expect(clone.nodes.map((n) => [n.id, n.parentId])).toEqual([
      ["new1", undefined],
      ["new2", "new1"],
    ]);
    expect(clone.nodes[1].position).toEqual({ x: 5, y: 5 });
    expect(clone.edges[0]).toMatchObject({
      id: "new3",
      source: "new1",
      target: "new2",
    });
  });

  it("offsets top-level nodes and keeps an existing outer zone", () => {
    const fragment = {
      nodes: [node("svc", { parentId: "zone", position: { x: 10, y: 10 } })],
      edges: [],
    };
    const [clone] = cloneFragment(fragment, new Set(["zone"]), counter()).nodes;
    expect(clone.parentId).toBe("zone");
    expect(clone.position).toEqual({ x: 30, y: 30 });
  });

  it("drops a parent that no longer exists", () => {
    const fragment = { nodes: [node("svc", { parentId: "gone" })], edges: [] };
    const [clone] = cloneFragment(fragment, new Set(), counter()).nodes;
    expect(clone.parentId).toBeUndefined();
  });
});
