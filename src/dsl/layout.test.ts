import { describe, expect, it } from "vitest";
import { parse } from "./parser";
import { layoutDiagram } from "./layout";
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
});
