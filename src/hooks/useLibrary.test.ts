import { beforeEach, describe, expect, it } from "vitest";
import { freeName, nextName, useLibrary } from "./useLibrary";
import { emptyDoc } from "../types/doc";
import { useDiagramStore } from "./useDiagramStore";

const editorSource = () => useDiagramStore.getState().source;
const names = () => useLibrary.getState().entries.map((e) => e.name);

beforeEach(() => {
  useDiagramStore.getState().loadDoc({ ...emptyDoc(), source: "A > B" });
  useLibrary.setState({
    entries: [{ id: "first", name: "Diagrama 1" }],
    activeId: "first",
    docs: {},
  });
});

describe("useLibrary", () => {
  it("creates a diagram, keeping the open one's content", () => {
    useLibrary.getState().create();
    const { activeId, docs } = useLibrary.getState();
    expect(names()).toEqual(["Diagrama 1", "Diagrama 2"]);
    expect(activeId).not.toBe("first");
    expect(docs.first.source).toBe("A > B");
    expect(editorSource()).toBe("");
  });

  it("switches diagrams back and forth", () => {
    useLibrary.getState().create("Seq", { ...emptyDoc(), source: "X > Y" });
    const second = useLibrary.getState().activeId;
    useLibrary.getState().open("first");
    expect(editorSource()).toBe("A > B");
    useLibrary.getState().open(second);
    expect(editorSource()).toBe("X > Y");
    expect(Object.keys(useLibrary.getState().docs)).toEqual(["first"]);
  });

  it("renames and removes, opening another when the open one goes", () => {
    useLibrary.getState().create("Two", { ...emptyDoc(), source: "two" });
    const two = useLibrary.getState().activeId;
    useLibrary.getState().rename(two, "Dois");
    expect(names()).toEqual(["Diagrama 1", "Dois"]);
    useLibrary.getState().remove(two);
    expect(names()).toEqual(["Diagrama 1"]);
    expect(useLibrary.getState().activeId).toBe("first");
    expect(editorSource()).toBe("A > B");
  });

  it("starts a fresh diagram when the last one is removed", () => {
    useLibrary.getState().remove("first");
    expect(names()).toEqual(["Diagrama 1"]);
    expect(useLibrary.getState().activeId).not.toBe("first");
    expect(editorSource()).toBe("");
  });
});

describe("nextName", () => {
  it("takes the first free number", () => {
    expect(nextName([{ id: "a", name: "Diagrama 2" }])).toBe("Diagrama 1");
    expect(nextName([{ id: "a", name: "Diagrama 1" }])).toBe("Diagrama 2");
  });
});

describe("freeName", () => {
  const entries = (...names: string[]) =>
    names.map((name, i) => ({ id: String(i), name }));

  it("keeps a free name and marks copies of a taken one", () => {
    expect(freeName(entries("A"), "Loja")).toBe("Loja");
    expect(freeName(entries("Loja"), "Loja")).toBe("Loja (cópia)");
    expect(freeName(entries("Loja", "Loja (cópia)"), "Loja")).toBe(
      "Loja (cópia 2)",
    );
  });
});
