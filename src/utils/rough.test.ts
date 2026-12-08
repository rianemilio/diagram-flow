import { describe, expect, it } from "vitest";
import { roughPath, roughRect, seedOf } from "./rough";

describe("rough", () => {
  it("draws the same outline for the same element", () => {
    const seed = seedOf("dsl:API");
    expect(roughRect(48, 48, seed)).toEqual(roughRect(48, 48, seed));
    expect(roughRect(48, 48, seed)).not.toEqual(
      roughRect(48, 48, seedOf("dsl:DB")),
    );
  });

  it("turns a path into sketchy path data", () => {
    const d = roughPath("M 0 0 L 100 0", seedOf("e1"));
    expect(d.startsWith("M")).toBe(true);
    expect(d).not.toBe("M 0 0 L 100 0");
  });
});
