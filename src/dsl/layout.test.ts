import { describe, expect, it } from "vitest";
import { parse } from "./parser";
import { layoutDiagram, toFlow } from "./layout";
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

describe("loops around zones", () => {
  it("keeps clear of a zone's name tab", () => {
    // B sits just under the App tab; LB blocks the way straight back and
    // C the way below.
    const { diagram } = parse("Q\nLB\nApp {\n  B\n  C\n}\nB --> Q");
    const box = (id: string, x: number, y: number) => ({
      id,
      x,
      y,
      width: 80,
      height: 40,
    });
    const laidOut = {
      id: "root",
      children: [
        box("dsl:Q", 0, 100),
        box("dsl:LB", 100, 100),
        {
          ...box("dsl:App", 200, 52),
          width: 300,
          height: 200,
          children: [box("dsl:B", 24, 48), box("dsl:C", 24, 148)],
        },
      ],
    };
    const [edge] = toFlow(diagram, laidOut).edges;
    expect(edge).toMatchObject({ sourceHandle: "top", targetHandle: "top" });
    // Above the zone's top (52), not through its 26px tab.
    expect(100 - edge.data!.offset!).toBeLessThan(52);
  });
});
