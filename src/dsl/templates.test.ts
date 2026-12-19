import { describe, expect, it } from "vitest";
import { TEMPLATES } from "./templates";
import { guessType, parseAny } from "./importCode";
import { unknownIcons } from "../components/code/iconCheck";

describe.each(TEMPLATES)("template $name", ({ type, code }) => {
  it("is told apart as the type it is meant for", () => {
    expect(guessType(code)).toBe(type);
  });

  it("parses without errors", () => {
    expect(parseAny(code).errors).toEqual([]);
  });

  it("only uses icons that exist", () => {
    expect(unknownIcons(code)).toEqual([]);
  });
});

it("offers every diagram type", () => {
  expect(new Set(TEMPLATES.map((t) => t.type))).toEqual(
    new Set(["architecture", "flowchart", "sequence", "er"]),
  );
});
