import { describe, expect, it } from "vitest";
import { sortParentsFirst } from "./nodeOrder";

const ids = (nodes: { id: string }[]) => nodes.map((n) => n.id);

describe("sortParentsFirst", () => {
  it("keeps an already valid order unchanged", () => {
    const nodes = [{ id: "zone" }, { id: "a", parentId: "zone" }, { id: "b" }];
    expect(ids(sortParentsFirst(nodes))).toEqual(["zone", "a", "b"]);
  });

  it("moves a parent in front of a child that precedes it", () => {
    const nodes = [
      { id: "svc", parentId: "zone" },
      { id: "other" },
      { id: "zone" },
    ];
    expect(ids(sortParentsFirst(nodes))).toEqual(["zone", "svc", "other"]);
  });

  it("orders nested parents from the root down", () => {
    const nodes = [
      { id: "svc", parentId: "inner" },
      { id: "inner", parentId: "outer" },
      { id: "outer" },
    ];
    expect(ids(sortParentsFirst(nodes))).toEqual(["outer", "inner", "svc"]);
  });

  it("keeps a node whose parent does not exist", () => {
    const nodes = [{ id: "orphan", parentId: "missing" }];
    expect(ids(sortParentsFirst(nodes))).toEqual(["orphan"]);
  });

  it("terminates on a parent cycle", () => {
    const nodes = [
      { id: "a", parentId: "b" },
      { id: "b", parentId: "a" },
    ];
    expect(sortParentsFirst(nodes)).toHaveLength(2);
  });
});
