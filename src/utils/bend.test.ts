import { describe, expect, it } from "vitest";
import { Position } from "@xyflow/react";
import { bendAt, bendAxis, bendCenter, elbowOffset } from "./bend";

const source = { x: 0, y: 0 };
const target = { x: 100, y: 200 };

describe("bendAxis", () => {
  it("moves a top-to-bottom elbow's segment up and down", () => {
    expect(bendAxis(source, Position.Bottom, target, Position.Top)).toBe("y");
  });

  it("moves a left-to-right elbow's segment sideways", () => {
    expect(bendAxis(source, Position.Right, target, Position.Left)).toBe("x");
  });

  it("has nothing to drag on a straight or backward edge", () => {
    const below = { x: 0, y: 200 };
    expect(bendAxis(source, Position.Bottom, below, Position.Top)).toBeNull();
    expect(bendAxis(target, Position.Bottom, source, Position.Top)).toBeNull();
  });

  it("has nothing to drag on an L-shaped edge", () => {
    expect(bendAxis(source, Position.Bottom, target, Position.Left)).toBeNull();
  });
});

describe("bend", () => {
  it("turns at its share of the distance", () => {
    expect(bendCenter("y", source, target, 0.25)).toBe(50);
  });

  it("follows a dragged point, kept off the nodes", () => {
    expect(bendAt("y", source, target, { x: 0, y: 50 })).toBe(0.25);
    expect(bendAt("y", source, target, { x: 0, y: -40 })).toBe(0.05);
    expect(bendAt("y", source, target, { x: 0, y: 900 })).toBe(0.95);
  });
});

describe("elbowOffset", () => {
  it("shrinks between close nodes so the elbow does not curl", () => {
    expect(elbowOffset("y", source, target)).toBe(20);
    expect(elbowOffset("y", source, { x: 100, y: 16 })).toBe(8);
  });
});
