import { describe, expect, it } from "vitest";
import { parseSequence } from "./parser";
import { layoutSequence } from "./layout";
import type { SeqNode } from "../../types/sequence";

const layout = (code: string) => layoutSequence(parseSequence(code).diagram);
const byId = (nodes: SeqNode[], id: string) => nodes.find((n) => n.id === id)!;
const center = (nodes: SeqNode[], name: string) => {
  const actor = byId(nodes, `seq:actor:${name}`);
  return actor.position.x + (actor.data as { width: number }).width / 2;
};

describe("layoutSequence", () => {
  it("puts actors in columns and messages in rows, in code order", () => {
    const nodes = layout("A > B: first\nB --> A: second");
    expect(center(nodes, "B")).toBeGreaterThan(center(nodes, "A"));
    const first = byId(nodes, "seq:msg:1");
    const second = byId(nodes, "seq:msg:2");
    expect(second.position.y).toBeGreaterThan(first.position.y);
    expect(first.data).toMatchObject({ reversed: false, self: false });
    expect(second.data).toMatchObject({ reversed: true, dashed: true });
    expect(first.position.x).toBe(center(nodes, "A"));
  });

  it("widens a column gap to fit a long message label", () => {
    const short = layout("A > B: hi");
    const long = layout(`A > B: ${"x".repeat(60)}`);
    const gap = (n: SeqNode[]) => center(n, "B") - center(n, "A");
    expect(gap(long)).toBeGreaterThan(gap(short));
    expect(gap(long)).toBeGreaterThan(60 * 7);
  });

  it("numbers messages when autoNumber is on", () => {
    const nodes = layout("autoNumber on\nA > B: go\nB > A");
    expect(byId(nodes, "seq:msg:2").data).toMatchObject({ label: "1. go" });
    expect(byId(nodes, "seq:msg:3").data).toMatchObject({ label: "2. " });
  });

  it("draws an activation bar from activate to deactivate", () => {
    const nodes = layout("activate B\nA > B\nB > C\ndeactivate B");
    const bar = nodes.find((n) => n.type === "seqActivation")!;
    expect(bar.position.x + 5).toBe(center(nodes, "B"));
    expect(bar.data).toMatchObject({ height: 56 });
  });

  it("frames a block around the columns it uses, sections inside", () => {
    const nodes = layout(
      "A > B\nalt [label: ok] {\n  B > C\n} else [label: no] {\n  C > B\n}",
    );
    const block = byId(nodes, "seq:block:2");
    expect(block.position.x).toBeLessThan(center(nodes, "B"));
    expect(block.position.x).toBeGreaterThan(center(nodes, "A"));
    const data = block.data as { sections: { label?: string; top: number }[] };
    expect(data.sections.map((s) => s.label)).toEqual(["ok", "no"]);
    expect(data.sections[1].top).toBeGreaterThan(data.sections[0].top);
    const inner = byId(nodes, "seq:msg:5");
    expect(inner.position.y).toBeLessThan(
      block.position.y + (block.data as { height: number }).height,
    );
  });

  it("runs every lifeline down past the last message", () => {
    const nodes = layout("A > B\nB > B: self");
    const last = byId(nodes, "seq:msg:2");
    const life = byId(nodes, "seq:life:A").data as { height: number };
    expect(40 + life.height).toBeGreaterThan(last.position.y + 40);
    expect(last.data).toMatchObject({ self: true, width: 36 });
  });
});
