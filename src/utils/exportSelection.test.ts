import { describe, expect, it } from "vitest";
import type { Edge, Node } from "@xyflow/react";
import { ANNOTATION_ATTR } from "../components/annotations/placement";
import {
  EDGE_LABEL_ATTR,
  exportSelection,
  keepInExport,
} from "./exportSelection";

const node = (id: string, selected = false, parentId?: string): Node => ({
  id,
  position: { x: 0, y: 0 },
  data: {},
  selected,
  parentId,
});
const edge = (source: string, target: string): Edge => ({
  id: `${source}-${target}`,
  source,
  target,
});

// Just enough of an element for the filter.
const el = (
  className: string,
  attrs: Record<string, string> = {},
  firstElementChild: HTMLElement | null = null,
) =>
  ({
    classList: { contains: (c: string) => className.split(" ").includes(c) },
    getAttribute: (name: string) => attrs[name] ?? null,
    hasAttribute: (name: string) => name in attrs,
    firstElementChild,
  }) as unknown as HTMLElement;
const edgeSvg = (id: string) =>
  el("", {}, el("react-flow__edge", { "data-id": id }));

describe("exportSelection", () => {
  it("exports everything when nothing is selected", () => {
    expect(exportSelection([node("a")], [])).toBeNull();
  });

  it("takes selected zones with their contents and inner connections", () => {
    const nodes = [
      node("zone", true),
      node("inner", false, "zone"),
      node("deep", false, "inner"),
      node("out"),
    ];
    const edges = [edge("inner", "deep"), edge("deep", "out")];
    const selection = exportSelection(nodes, edges)!;
    expect([...selection.nodeIds]).toEqual(["zone", "inner", "deep"]);
    expect([...selection.edgeIds]).toEqual(["inner-deep"]);
  });
});

describe("keepInExport", () => {
  const keep = keepInExport({
    nodeIds: new Set(["a"]),
    edgeIds: new Set(["a-b"]),
  });

  it("keeps selected nodes, edges and edge labels only", () => {
    expect(keep(el("react-flow__node", { "data-id": "a" }))).toBe(true);
    expect(keep(el("react-flow__node", { "data-id": "z" }))).toBe(false);
    expect(keep(edgeSvg("a-b"))).toBe(true);
    expect(keep(edgeSvg("a-z"))).toBe(false);
    expect(keep(el("", { [EDGE_LABEL_ATTR]: "x-y" }))).toBe(false);
  });

  it("drops the title and legend but keeps other elements", () => {
    expect(keep(el("", { [ANNOTATION_ATTR]: "" }))).toBe(false);
    expect(keep(el("inner-wrapper"))).toBe(true);
  });

  it("always drops resize handles, and nothing else without selection", () => {
    const all = keepInExport(null);
    expect(all(el("react-flow__resize-control handle"))).toBe(false);
    expect(all(el("react-flow__node", { "data-id": "z" }))).toBe(true);
  });
});
