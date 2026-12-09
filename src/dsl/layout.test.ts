import { describe, expect, it } from "vitest";
import { parse } from "./parser";
import {
  backPathIsClear,
  handlesFor,
  layoutDiagram,
  loopAround,
} from "./layout";
import type { AppNode } from "../types/diagram";

const layout = (code: string) => layoutDiagram(parse(code).diagram);
const byId = (nodes: AppNode[], id: string) => nodes.find((n) => n.id === id)!;

describe("layoutDiagram", () => {
  it("places connected nodes along the direction", async () => {
    const right = await layout("A > B");
    expect(byId(right.nodes, "dsl:B").position.x).toBeGreaterThan(
      byId(right.nodes, "dsl:A").position.x,
    );

    const down = await layout("direction down\nA > B");
    expect(byId(down.nodes, "dsl:B").position.y).toBeGreaterThan(
      byId(down.nodes, "dsl:A").position.y,
    );
    expect(down.edges[0]).toMatchObject({
      sourceHandle: "bottom",
      targetHandle: "top",
    });
  });

  it("sizes groups around their children with parent-relative positions", async () => {
    const { nodes } = await layout(`
      VPC [color: green] {
        API [icon: aws-api-gateway]
        DB [icon: aws-rds]
      }
      API > DB
    `);
    const vpc = byId(nodes, "dsl:VPC");
    const api = byId(nodes, "dsl:API");

    expect(vpc).toMatchObject({
      type: "zone",
      data: { label: "VPC", color: "#38A169" },
    });
    expect(api.parentId).toBe("dsl:VPC");
    expect(api.position.y).toBeGreaterThanOrEqual(48);
    expect(Number(vpc.style?.width)).toBeGreaterThan(api.position.x);
    expect(nodes.indexOf(vpc)).toBeLessThan(nodes.indexOf(api));
  });

  it("maps node and connection properties to the canvas", async () => {
    const { nodes, edges } = await layout(
      "U [icon: user, label: Customer]\nU --> S: HTTPS [color: red, connectorStyle: arc]",
    );
    expect(byId(nodes, "dsl:U").data).toEqual({
      label: "Customer",
      icon: "FaUser",
    });
    expect(byId(nodes, "dsl:S").data).toEqual({ label: "S", icon: "" });
    expect(edges[0].data).toEqual({
      arrow: "forward",
      dashed: true,
      label: "HTTPS",
      color: "#E53E3E",
      path: "arc",
    });
  });

  it("lays out a group connected to its own child", async () => {
    const { nodes } = await layout("G {\n  A\n}\nG > A");
    expect(nodes).toHaveLength(2);
  });

  it("draws nodes with a valid shape as shape nodes", async () => {
    const { nodes } = await layout(
      "Start [shape: oval]\nOk? [shape: diamond, color: red]\nBad [shape: circle]",
    );
    expect(byId(nodes, "dsl:Start")).toMatchObject({
      type: "shape",
      data: { shape: "oval", color: undefined },
    });
    expect(byId(nodes, "dsl:Ok?")).toMatchObject({
      type: "shape",
      data: { shape: "diamond", color: "#E53E3E" },
    });
    expect(byId(nodes, "dsl:Bad").type).toBe("service");
  });

  it("loops connections that go back around a side", async () => {
    const { edges } = await layout("direction down\nA > B > C\nC > B: retry");
    expect(edges[0]).toMatchObject({
      sourceHandle: "bottom",
      targetHandle: "top",
    });
    // ELK picks which edge of the B-C cycle runs against the flow.
    const looped = edges
      .slice(1)
      .filter((e) => e.sourceHandle === e.targetHandle);
    expect(looped).toHaveLength(1);
  });
});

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

describe("routing inside zones", () => {
  it("keeps rows in a zone as far apart as anywhere else", async () => {
    const { nodes } = await layout(
      "direction down\nApp {\n  A [icon: user]\n  B [icon: user]\n}\nA > B",
    );
    const gap =
      byId(nodes, "dsl:B").position.y - byId(nodes, "dsl:A").position.y;
    // A node is 76 tall; the rows keep the 70 gap between layers.
    expect(gap).toBeGreaterThanOrEqual(76 + 70);
  });

  it("takes a connection going back straight across when clear", async () => {
    // ELK stacks Dados above App, so Api > Queue runs against the flow.
    const { edges } = await layout(
      "direction down\nApp {\n  Api\n  Worker\n}\nDados {\n  Queue\n}\n" +
        "Api > Queue\nQueue > Worker",
    );
    const back = edges.find((e) => e.source === "dsl:Api")!;
    expect(back).toMatchObject({ sourceHandle: "top", targetHandle: "bottom" });
  });
});
