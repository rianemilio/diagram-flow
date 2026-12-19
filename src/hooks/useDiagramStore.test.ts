import { beforeEach, describe, expect, it } from "vitest";
import { useDiagramStore } from "./useDiagramStore";
import { emptyDoc } from "../types/doc";
import type { AppNode } from "../types/diagram";

const store = () => useDiagramStore.getState();
const box: AppNode = {
  id: "a",
  type: "service",
  position: { x: 0, y: 0 },
  data: { label: "A", icon: "" },
};
const before = { ...emptyDoc(), nodes: [box] };
const after = { ...emptyDoc(), mode: "code" as const, source: "X > Y" };

beforeEach(() => store().loadDoc(before));

describe("replaceDoc", () => {
  it("undoes and redoes as one step, the whole diagram", () => {
    store().replaceDoc(after);
    expect(store()).toMatchObject({ mode: "code", source: "X > Y" });

    store().undo();
    expect(store()).toMatchObject({
      mode: "freeform",
      source: "",
      nodes: [box],
    });

    store().redo();
    expect(store()).toMatchObject({ mode: "code", source: "X > Y" });
  });

  it("survives the layout of the new code", () => {
    store().replaceDoc(after);
    // The first layout of new code resets canvas history.
    store().takeSnapshot();
    store().replaceFromCode({ nodes: [], edges: [] }, true, {});
    expect(store().history.past).toHaveLength(1);

    store().undo();
    expect(store().nodes).toEqual([box]);
  });
});

describe("undo in an ER diagram", () => {
  it("survives the layout that follows each edit", () => {
    store().loadDoc({ ...emptyDoc(), diagramType: "er", source: "a { id }" });

    // An edit from the canvas, then the layout of the new code, which
    // brings a new structure and so resets the canvas-only history.
    store().editSource("a { id }\nb { id }");
    store().replaceFromCode({ nodes: [box], edges: [] }, true, {});
    expect(store().source).toBe("a { id }\nb { id }");

    store().undo();
    expect(store().source).toBe("a { id }");
  });
});
