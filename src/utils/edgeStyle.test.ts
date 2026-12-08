import { describe, expect, it } from "vitest";
import { withEdgeData } from "./edgeStyle";

const raw = { id: "e1", source: "a", target: "b" };

describe("withEdgeData", () => {
  it("upgrades a plain edge to a forward elbow arrow", () => {
    const edge = withEdgeData(raw);
    expect(edge.type).toBe("diagram");
    expect(edge.zIndex).toBeGreaterThan(0);
    expect(edge.data).toEqual({
      arrow: "forward",
      path: "elbow",
      dashed: false,
    });
    // No color of its own, so the arrowhead takes the theme default.
    expect(edge.markerEnd).not.toHaveProperty("color");
    expect(edge.markerStart).toBeUndefined();
  });

  it.each([
    ["forward", false, true],
    ["backward", true, false],
    ["both", true, true],
    ["none", false, false],
  ] as const)("%s arrow: start=%s end=%s", (arrow, start, end) => {
    const edge = withEdgeData(raw, { arrow });
    expect(!!edge.markerStart).toBe(start);
    expect(!!edge.markerEnd).toBe(end);
  });

  it("keeps existing data and colors the arrowhead", () => {
    const labeled = withEdgeData(raw, { label: "HTTPS", dashed: true });
    const edge = withEdgeData(labeled, { color: "#ff0000" });
    expect(edge.data).toMatchObject({
      label: "HTTPS",
      dashed: true,
      color: "#ff0000",
    });
    expect(edge.markerEnd).toMatchObject({ color: "#ff0000" });
  });

  it("colors the arrowhead only for colored connections", () => {
    const edge = withEdgeData(raw, { color: "#E53E3E" });
    expect(edge.markerEnd).toMatchObject({ color: "#E53E3E" });
  });
});
