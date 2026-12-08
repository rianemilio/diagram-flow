import { describe, expect, it } from "vitest";
import { GAP, TITLE_ROOM, legendTransform } from "./placement";

const bounds = { x: 0, y: 0, width: 200, height: 100 };

describe("legendTransform", () => {
  it("puts the legend outside the diagram on the chosen side", () => {
    expect(legendTransform("top-right", bounds, false)).toBe(
      `translate(${200 + GAP}px, 0px) translate(0%, 0%)`,
    );
    expect(legendTransform("bottom-left", bounds, false)).toBe(
      `translate(${-GAP}px, 100px) translate(-100%, -100%)`,
    );
  });

  it("goes above the title when placed on top", () => {
    expect(legendTransform("top", bounds, true)).toBe(
      `translate(100px, ${-GAP - TITLE_ROOM}px) translate(-50%, -100%)`,
    );
  });
});
