import { Position } from "@xyflow/react";
import type { Point } from "./geometry";

// The axis an elbow's middle segment moves along: "y" for a horizontal
// segment between a bottom and a top handle, "x" for a vertical one
// between a right and a left handle.
export type BendAxis = "x" | "y";

// Keeps the turn clear of the nodes' own handles.
const MARGIN = 0.05;

// An elbow has a draggable middle segment only when it runs forward
// from one side to the opposite one; other shapes have no such segment.
export function bendAxis(
  source: Point,
  sourcePosition: Position,
  target: Point,
  targetPosition: Position,
): BendAxis | null {
  if (sourcePosition === Position.Bottom && targetPosition === Position.Top)
    return target.y > source.y && target.x !== source.x ? "y" : null;
  if (sourcePosition === Position.Right && targetPosition === Position.Left)
    return target.x > source.x && target.y !== source.y ? "x" : null;
  return null;
}

// How far an elbow first runs out of its node, as React Flow's default,
// but no more than half the gap: from nodes closer than that it would
// curl back on itself.
export const elbowOffset = (axis: BendAxis, source: Point, target: Point) =>
  Math.min(20, Math.abs(target[axis] - source[axis]) / 2);

// The coordinate along the axis where the path turns.
export const bendCenter = (
  axis: BendAxis,
  source: Point,
  target: Point,
  bend: number,
) => source[axis] + (target[axis] - source[axis]) * bend;

// The bend that puts the turn at a dragged point, kept within the edge.
export function bendAt(
  axis: BendAxis,
  source: Point,
  target: Point,
  point: Point,
) {
  const ratio = (point[axis] - source[axis]) / (target[axis] - source[axis]);
  return Math.min(1 - MARGIN, Math.max(MARGIN, ratio));
}
