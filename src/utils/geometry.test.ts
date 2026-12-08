import { describe, expect, it } from "vitest";
import { findInnermostAt } from "./geometry";

const outer = { id: "outer", x: 0, y: 0, width: 500, height: 500 };
const inner = { id: "inner", x: 100, y: 100, width: 200, height: 200 };
const aside = { id: "aside", x: 600, y: 0, width: 100, height: 100 };

describe("findInnermostAt", () => {
  it("returns undefined outside every rect", () => {
    expect(findInnermostAt([outer, aside], { x: 550, y: 550 })).toBeUndefined();
  });

  it("returns the only rect containing the point", () => {
    expect(findInnermostAt([outer, aside], { x: 650, y: 50 })?.id).toBe(
      "aside",
    );
  });

  it("prefers the nested rect regardless of array order", () => {
    expect(findInnermostAt([outer, inner], { x: 150, y: 150 })?.id).toBe(
      "inner",
    );
    expect(findInnermostAt([inner, outer], { x: 150, y: 150 })?.id).toBe(
      "inner",
    );
  });

  it("falls back to the outer rect outside the nested one", () => {
    expect(findInnermostAt([outer, inner], { x: 50, y: 50 })?.id).toBe("outer");
  });
});
