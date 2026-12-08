import { describe, expect, it } from "vitest";
import { zoneColors } from "./zoneColors";

describe("zoneColors", () => {
  it("tints more in bold and fills the label tab", () => {
    expect(zoneColors("#3182CE", "pastel").fill).toContain("8%");
    expect(zoneColors("#3182CE", "bold")).toMatchObject({
      fill: expect.stringContaining("25%"),
      tabBackground: "#3182CE",
    });
  });

  it("leaves outline zones unfilled", () => {
    expect(zoneColors("#3182CE", "outline").fill).toBe("transparent");
  });
});
