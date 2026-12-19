import { describe, expect, it } from "vitest";
import { TEMPLATES } from "../templates";
import { clipToBox, endsOf, markOf } from "./geometry";
import { buildPreview, previewOf } from "./build";

describe("clipToBox", () => {
  const box = { x: 0, y: 0, width: 100, height: 40 };

  it("leaves the box through the side facing the target", () => {
    expect(clipToBox(box, { x: 300, y: 20 })).toEqual({ x: 100, y: 20 });
    expect(clipToBox(box, { x: 50, y: -200 })).toEqual({ x: 50, y: 0 });
  });

  it("stays put when the target is the center", () => {
    expect(clipToBox(box, { x: 50, y: 20 })).toEqual({ x: 50, y: 20 });
  });
});

describe("endsOf", () => {
  it("reads > as an arrowhead, or as many-to-one in ER", () => {
    expect(endsOf("forward", false)).toEqual(["none", "arrow"]);
    expect(endsOf("forward", true)).toEqual(["many", "one"]);
    expect(endsOf("both", true)).toEqual(["many", "many"]);
  });
});

describe("markOf", () => {
  it("draws nothing for a bare end, and a crow's foot of three prongs", () => {
    expect(markOf("none", { x: 0, y: 0 }, { x: 10, y: 0 })).toBeNull();
    const many = markOf("many", { x: 0, y: 0 }, { x: 50, y: 0 })!;
    expect(many.d.match(/M/g)).toHaveLength(3);
    expect(many.filled).toBe(false);
    expect(markOf("arrow", { x: 0, y: 0 }, { x: 50, y: 0 })!.filled).toBe(true);
  });
});

describe("buildPreview", () => {
  it("places the boxes and joins them with lines", async () => {
    const preview = await buildPreview("A > B");
    expect(preview.boxes.map((b) => b.label)).toEqual(["A", "B"]);
    expect(preview.lines).toHaveLength(1);
    expect(preview.lines[0].marks).toHaveLength(1);
  });

  it("draws tables with their columns and crow's feet", async () => {
    const preview = await buildPreview(
      "a { id string pk, x int }\nb { id string pk }\na.x > b.id",
    );
    expect(preview.boxes[0]).toMatchObject({ kind: "table", rows: 2 });
    expect(preview.lines[0].marks).toHaveLength(2);
  });

  it("draws a sequence as actors, lifelines and messages", async () => {
    const preview = await buildPreview(
      "activate B\nA > B: hi\nB --> A: ok\ndeactivate B",
    );
    expect(preview.boxes.map((b) => b.kind)).toEqual(["actor", "actor"]);
    expect(preview.lines.filter((l) => l.dashed).length).toBeGreaterThanOrEqual(
      3,
    );
    expect(preview.texts.map((t) => t.text)).toEqual(["hi", "ok"]);
  });

  it("keeps the same drawing for the same code", () => {
    expect(previewOf("A > B")).toBe(previewOf("A > B"));
  });
});

describe("every template", () => {
  it.each(TEMPLATES)(
    "$name has a preview that fits its box",
    async ({ code }) => {
      const { boxes, lines, viewBox } = await buildPreview(code);
      expect(boxes.length).toBeGreaterThan(1);
      expect(lines.length).toBeGreaterThan(0);
      expect(viewBox.width).toBeGreaterThan(0);
      expect(viewBox.height).toBeGreaterThan(0);
      for (const b of boxes) {
        expect(b.x).toBeGreaterThanOrEqual(viewBox.x);
        expect(b.x + b.width).toBeLessThanOrEqual(viewBox.x + viewBox.width);
        expect(b.y + b.height).toBeLessThanOrEqual(viewBox.y + viewBox.height);
      }
    },
  );
});
