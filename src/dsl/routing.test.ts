import { describe, expect, it } from "vitest";
import { backPathIsClear, handlesFor, loopAround } from "./routing";

describe("handlesFor", () => {
  it("joins facing sides within a rank", () => {
    expect(handlesFor("down", { x: 0, y: 0 }, { x: 100, y: 0 })).toEqual([
      "right",
      "left",
    ]);
    expect(handlesFor("right", { x: 0, y: 50 }, { x: 0, y: 0 })).toEqual([
      "top",
      "bottom",
    ]);
  });

  it("follows the flow, whichever way it runs", () => {
    expect(handlesFor("left", { x: 100, y: 0 }, { x: 0, y: 0 })).toEqual([
      "left",
      "right",
    ]);
    expect(handlesFor("up", { x: 0, y: 0 }, { x: 0, y: 100 })).toEqual([
      "right",
      "right",
    ]);
  });
});

describe("loopAround", () => {
  const box = (x: number, y: number, width = 100) => ({
    x,
    y,
    width,
    height: 40,
  });

  it("loops around the side that needs the shorter detour", () => {
    const from = box(0, 200);
    const to = box(0, 0);
    expect(loopAround("down", from, to, [box(-20, 100, 180)])).toEqual({
      side: "left",
      offset: 44,
    });
    expect(loopAround("down", from, to, [box(150, 200)])).toEqual({
      side: "left",
      offset: 24,
    });
  });

  it("ignores nodes outside the span, preferring the far side on a tie", () => {
    expect(
      loopAround("right", box(200, 0), box(0, 0), [box(600, 400)]),
    ).toEqual({
      side: "bottom",
      offset: 24,
    });
  });
});

describe("backPathIsClear", () => {
  const box = (x: number, y: number) => ({ x, y, width: 80, height: 40 });
  const from = box(300, 200);
  const to = box(0, 0);

  it("runs straight back across an empty gap", () => {
    const sameRank = box(150, 200);
    expect(backPathIsClear("down", from, to, [from, to, sameRank])).toBe(true);
  });

  it("is blocked by a node in the way", () => {
    expect(backPathIsClear("down", from, to, [box(150, 100)])).toBe(false);
  });

  it("needs room between the two nodes", () => {
    expect(backPathIsClear("down", box(300, 70), to, [])).toBe(false);
  });
});
