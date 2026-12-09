import { describe, expect, it } from "vitest";
import {
  appendMessage,
  moveLine,
  removeActor,
  removeLines,
  reorderActors,
  setMessageLabel,
  setMessageStyle,
  setStatement,
} from "./edit";
import { parseSequence } from "./parser";

describe("sequence edits: messages", () => {
  it("appends a message, quoting names when needed", () => {
    expect(appendMessage("A > B", "Web App", "API: v2")).toBe(
      'A > B\nWeb App > "API: v2"\n',
    );
  });

  it("rewrites a label but keeps arrow, props and indentation", () => {
    const code = "loop {\n  A --> B: old [color: red]\n}";
    expect(setMessageLabel(code, 2, "new: x")).toBe(
      'loop {\n  A --> B: "new: x" [color: red]\n}',
    );
    expect(setMessageLabel("A > B", 1, "hi")).toBe("A > B: hi");
    expect(setMessageLabel("A > B: hi", 1, "")).toBe("A > B");
  });

  it("removes lines", () => {
    expect(removeLines("A > B\nB > C\nC > A", [1, 3])).toBe("B > C");
  });

  it("moves a line before or after another, into its block", () => {
    const code = "A > B: 1\nloop {\n  B > C: 2\n}\nC > A: 3";
    expect(moveLine(code, 5, 3, false)).toBe(
      "A > B: 1\nloop {\n  C > A: 3\n  B > C: 2\n}",
    );
    expect(moveLine(code, 1, 3, true)).toBe(
      "loop {\n  B > C: 2\n  A > B: 1\n}\nC > A: 3",
    );
  });
});

describe("sequence edits: actors", () => {
  it("removes an actor with its messages and activations", () => {
    const code = "B [icon: user]\nA > B\nA > C\nactivate B\nC > A";
    expect(removeActor(code, "B")).toBe("A > C\nC > A");
  });

  it("reorders columns by declaring every actor up front", () => {
    const code = "title T\nB [color: red]\nA > B\nB > C";
    const next = reorderActors(code, ["C", "B", "A"]);
    expect(next).toBe("title T\nC\nB [color: red]\nA\nA > B\nB > C");
    expect(parseSequence(next).diagram.actors.map((a) => a.name)).toEqual([
      "C",
      "B",
      "A",
    ]);
  });
});

describe("setStatement", () => {
  it("replaces the statement or adds it at the top", () => {
    expect(setStatement("typeface mono\nA > B", "typeface", "rough")).toBe(
      "typeface rough\nA > B",
    );
    expect(setStatement("A > B", "typeface", "rough")).toBe(
      "typeface rough\nA > B",
    );
  });
});

describe("setMessageStyle", () => {
  it("rewrites the operator, keeping label and other props", () => {
    const code = '  A > B: "x: y" [color: red]';
    expect(setMessageStyle(code, 1, { arrow: "both", dashed: true })).toBe(
      '  A <--> B: "x: y" [color: red]',
    );
  });

  it("sets and clears the color", () => {
    expect(setMessageStyle("A > B: hi", 1, { color: "blue" })).toBe(
      "A > B: hi [color: blue]",
    );
    expect(setMessageStyle("A > B: [color: red]", 1, { color: undefined })).toBe(
      "A > B",
    );
  });
});
