import { describe, expect, it } from "vitest";
import { SHAPES, isShape, shapePaths, shapeSize, type Shape } from "./shapes";

const all = Object.keys(SHAPES) as Shape[];

describe("shapeSize", () => {
  it("keeps the base size for short labels", () => {
    expect(shapeSize("rectangle", "A")).toEqual({ width: 120, height: 48 });
  });

  it("widens the shape for long labels, more for pointed shapes", () => {
    const label = "A rather long decision label";
    const rect = shapeSize("rectangle", label).width;
    expect(rect).toBeGreaterThan(120);
    expect(shapeSize("diamond", label).width).toBeGreaterThan(rect);
  });
});

describe("text shape", () => {
  it("is a known shape that keeps short labels compact", () => {
    expect(isShape("text")).toBe(true);
    expect(shapeSize("text", "Note").height).toBeLessThan(
      shapeSize("rectangle", "Note").height,
    );
  });
});

describe("shapePaths", () => {
  it("draws a closed outline for every shape", () => {
    for (const shape of all) {
      const [outline] = shapePaths(shape, 120, 60);
      expect(outline, shape).toMatch(/^M .* Z$/);
      expect(outline, shape).not.toContain("NaN");
    }
  });

  it("adds the rim of a cylinder as a second stroke", () => {
    expect(shapePaths("cylinder", 100, 60)).toHaveLength(2);
  });
});

describe("isShape", () => {
  it("accepts only known shape names", () => {
    expect(isShape("diamond")).toBe(true);
    expect(isShape("circle")).toBe(false);
  });
});
