import { describe, expect, it } from "vitest";
import { parseSequence } from "./parser";
import type { SeqBlock } from "./types";

describe("parseSequence: actors and messages", () => {
  it("creates actors in order of first appearance", () => {
    const { diagram, errors } = parseSequence(
      "DB [icon: aws-rds]\nWeb > API: login\nAPI > DB",
    );
    expect(errors).toEqual([]);
    expect(diagram.actors).toEqual([
      { name: "DB", props: { icon: "aws-rds" }, line: 1 },
      { name: "Web", props: {}, line: undefined },
      { name: "API", props: {}, line: undefined },
    ]);
  });

  it("reads arrows, dashes, labels and message props", () => {
    const { diagram } = parseSequence(
      'API --> Web: "ok: 200" [color: green]\nWeb <> API',
    );
    expect(diagram.items).toEqual([
      {
        kind: "message",
        from: "API",
        to: "Web",
        arrow: "forward",
        dashed: true,
        label: "ok: 200",
        props: { color: "green" },
        line: 1,
      },
      expect.objectContaining({ arrow: "both", dashed: false, line: 2 }),
    ]);
  });

  it("rejects chained messages and duplicate declarations", () => {
    const { errors } = parseSequence("A > B > C\nX\nX");
    expect(errors.map((e) => e.line)).toEqual([1, 3]);
  });
});

describe("parseSequence: statements", () => {
  it("reads title, style, autoNumber and activations", () => {
    const { diagram, errors } = parseSequence(
      "title Login\ntypeface rough\nautoNumber on\nactivate Web\ndeactivate Web",
    );
    expect(errors).toEqual([]);
    expect(diagram).toMatchObject({
      title: "Login",
      autoNumber: true,
      style: { typeface: "rough" },
    });
    expect(diagram.items.map((i) => i.kind)).toEqual([
      "activate",
      "deactivate",
    ]);
  });
});

describe("parseSequence: blocks", () => {
  it("nests messages in block sections", () => {
    const { diagram, errors } = parseSequence(`
      alt [label: valid, color: green] {
        A > B: ok
        loop [label: retry] {
          B > C
        }
      } else [label: invalid] {
        A > B: error
      }
      A > C`);
    expect(errors).toEqual([]);
    expect(diagram.items).toHaveLength(2);
    const alt = diagram.items[0] as SeqBlock;
    expect(alt.type).toBe("alt");
    expect(alt.sections.map((s) => [s.label, s.color, s.items.length])).toEqual(
      [
        ["valid", "green", 2],
        ["invalid", undefined, 1],
      ],
    );
    expect((alt.sections[0].items[1] as SeqBlock).type).toBe("loop");
  });

  it("only lets alt use else and par use and", () => {
    const { errors } = parseSequence("loop {\n} else {\n}");
    expect(errors).toEqual([
      { line: 2, message: '"else" does not belong in a loop block' },
    ]);
  });

  it("reports unclosed blocks, stray braces and unknown blocks", () => {
    expect(parseSequence("opt {\nA > B").errors).toEqual([
      { line: 1, message: "The opt block is never closed" },
    ]);
    expect(parseSequence("}").errors[0].line).toBe(1);
    expect(parseSequence("group {").errors[0].message).toContain(
      "Unknown block",
    );
  });
});
