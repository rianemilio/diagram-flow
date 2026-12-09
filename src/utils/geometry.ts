export type Point = { x: number; y: number };
export type Rect = Point & { width: number; height: number };

export const containsPoint = (rect: Rect, p: Point) =>
  p.x >= rect.x &&
  p.x <= rect.x + rect.width &&
  p.y >= rect.y &&
  p.y <= rect.y + rect.height;

// Nested zones all contain the point; the smallest one is the innermost.
export function findInnermostAt<T extends Rect>(rects: T[], p: Point) {
  return rects
    .filter((rect) => containsPoint(rect, p))
    .sort((a, b) => a.width * a.height - b.width * b.height)[0];
}

// Grid snapping aligns node corners, not centres, so handles of nodes with
// different sizes sit a few pixels apart even when they look aligned. Within
// half a grid step the target is moved in line, so the edge draws straight
// instead of with a tiny step.
const ALIGN_TOLERANCE = 5;

export function alignTarget(
  source: Point,
  target: Point,
  horizontal: boolean,
): Point {
  const axis = horizontal ? "y" : "x";
  if (Math.abs(target[axis] - source[axis]) > ALIGN_TOLERANCE) return target;
  return { ...target, [axis]: source[axis] };
}
