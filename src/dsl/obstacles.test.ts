import { describe, expect, it } from "vitest";
import { parse } from "./parser";
import { obstaclesFor } from "./obstacles";

const { diagram } = parse(
  "Out\nGCP {\n  Topic\n  Run {\n    API\n  }\n}\nAPI > Topic\nAPI > Out",
);
const rect = (x: number, y: number, width: number, height: number) => ({
  x,
  y,
  width,
  height,
});
const rects = new Map([
  ["dsl:Out", rect(0, 0, 80, 40)],
  ["dsl:GCP", rect(100, 0, 600, 400)],
  ["dsl:Topic", rect(124, 48, 80, 40)],
  ["dsl:Run", rect(300, 48, 300, 200)],
  ["dsl:API", rect(324, 96, 80, 40)],
]);
const obstacles = obstaclesFor(diagram, rects);
// A zone as loops see it: half its padding in from each border.
const inner = (r: ReturnType<typeof rect>) =>
  rect(r.x + 12, r.y + 12, r.width - 24, r.height - 24);

describe("obstaclesFor", () => {
  it("goes around a zone holding one end, not one holding both", () => {
    const { blocking, exits } = obstacles("API", "Topic");
    expect(exits).toEqual([inner(rects.get("dsl:Run")!)]);
    expect(blocking).not.toContainEqual(inner(rects.get("dsl:GCP")!));
  });

  it("keeps clear of zones holding neither end", () => {
    const { blocking, exits } = obstacles("Out", "Topic");
    expect(exits).toEqual([inner(rects.get("dsl:GCP")!)]);
    expect(blocking).toContainEqual(inner(rects.get("dsl:Run")!));
  });

  it("always avoids nodes and zone name tabs", () => {
    const { blocking } = obstacles("API", "Topic");
    expect(blocking).toContainEqual(rects.get("dsl:Out"));
    expect(blocking).toContainEqual({ x: 100, y: 0, width: 45, height: 26 });
  });
});
