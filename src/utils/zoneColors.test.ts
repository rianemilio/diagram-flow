import { describe, expect, it } from "vitest";
import { zoneColors } from "./zoneColors";

const flat = { styleMode: "shadow" } as const;

describe("zoneColors", () => {
  it("tints more in bold and fills the label tab", () => {
    expect(
      zoneColors("#3182CE", { ...flat, colorMode: "pastel" }).fill,
    ).toContain("8%");
    expect(zoneColors("#3182CE", { ...flat, colorMode: "bold" })).toMatchObject(
      {
        fill: expect.stringContaining("25%"),
        tabBackground: "#3182CE",
      },
    );
  });

  it("leaves outline zones unfilled, even in watercolor", () => {
    expect(
      zoneColors("#3182CE", { colorMode: "outline", styleMode: "watercolor" })
        .fill,
    ).toBe("transparent");
  });

  it("paints watercolor zones with layered blotches", () => {
    const { fill } = zoneColors("#3182CE", {
      colorMode: "pastel",
      styleMode: "watercolor",
    });
    expect(fill.match(/radial-gradient/g)).toHaveLength(3);
  });
});
