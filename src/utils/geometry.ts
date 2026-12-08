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
