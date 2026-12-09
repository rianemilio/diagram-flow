import { describe, expect, it } from "vitest";
import type { AppEdge, AppNode, DiagramEdgeData } from "../types/diagram";
import { withEdgeData } from "../utils/edgeStyle";
import { parse } from "./parser";
import { quoteName, toDsl } from "./serializer";

const service = (
  id: string,
  label: string,
  icon = "",
  parentId?: string,
): AppNode => ({
  id,
  type: "service",
  position: { x: 0, y: 0 },
  parentId,
  data: { label, icon },
});
const zone = (
  id: string,
  label: string,
  color = "#3182CE",
  parentId?: string,
): AppNode => ({
  id,
  type: "zone",
  position: { x: 0, y: 0 },
  parentId,
  data: { label, color },
});
const edge = (
  source: string,
  target: string,
  data: Partial<DiagramEdgeData> = {},
): AppEdge => withEdgeData({ id: `${source}-${target}`, source, target }, data);

describe("toDsl", () => {
  it("writes nested zones, icons and connections", () => {
    const nodes = [
      zone("z", "VPC"),
      zone("s", "Subnet", "#38A169", "z"),
      service("api", "API", "aws-api-gateway", "s"),
      service("user", "User", "FaUser"),
    ];
    const edges = [edge("user", "api", { label: "HTTPS" })];
    expect(toDsl(nodes, edges)).toBe(
      [
        "VPC [color: blue] {",
        "  Subnet [color: green] {",
        "    API [icon: aws-api-gateway]",
        "  }",
        "}",
        "User [icon: user]",
        "",
        "User > API: HTTPS",
      ].join("\n"),
    );
  });

  it.each([
    [{ arrow: "backward", dashed: true }, "A <-- B"],
    [{ arrow: "none", dashed: false }, "A - B"],
    [
      { arrow: "both", path: "arc", color: "#E53E3E" },
      "A <> B: [color: red, connectorStyle: arc]",
    ],
  ] as const)("writes connection style %o", (data, line) => {
    const nodes = [service("a", "A"), service("b", "B")];
    expect(
      toDsl(nodes, [edge("a", "b", data)])
        .split("\n")
        .at(-1),
    ).toBe(line);
  });

  it("disambiguates repeated labels", () => {
    const code = toDsl([service("a", "API"), service("b", "API")], []);
    expect(code).toBe("API\nAPI 2 [label: API]");
  });

  it("quotes names that would not parse bare", () => {
    expect(quoteName("web-01")).toBe("web-01");
    expect(quoteName("GET /a, /b")).toBe('"GET /a, /b"');
    expect(quoteName("Layout Service")).toBe('"Layout Service"');
    expect(quoteName("a - b")).toBe('"a - b"');
  });

  it("produces code that parses back to the same diagram", () => {
    const nodes = [
      zone("z", "Layout: core"),
      service("a", 'Say "hi"', "aws-lambda", "z"),
      service("b", "API"),
      service("c", "API"),
    ];
    const edges = [
      edge("a", "b", { label: "x: y", dashed: true }),
      edge("b", "c"),
    ];
    const { diagram, errors } = parse(toDsl(nodes, edges));

    expect(errors).toEqual([]);
    expect(
      diagram.nodes.map((n) => [
        n.isGroup,
        n.parent ?? null,
        n.props.label ?? n.name,
      ]),
    ).toEqual([
      [true, null, "Layout: core"],
      [false, "Layout: core", "Say 'hi'"],
      [false, null, "API"],
      [false, null, "API"],
    ]);
    expect(diagram.edges.map((e) => [e.from, e.to, e.label, e.dashed])).toEqual(
      [
        ["Say 'hi'", "API", "x: y", true],
        ["API", "API 2", undefined, false],
      ],
    );
  });
});

describe("toDsl: style", () => {
  it("writes only the style statements that differ from the default", () => {
    const style = {
      colorMode: "pastel",
      styleMode: "plain",
      typeface: "rough",
    } as const;
    const code = toDsl([service("a", "API")], [], style);
    expect(code.split("\n").slice(0, 3)).toEqual([
      "styleMode plain",
      "typeface rough",
      "",
    ]);
    expect(parse(code).diagram.style).toEqual(style);
  });
});

describe("toDsl: shapes", () => {
  it("writes the shape and color, and parses back", () => {
    const shape: AppNode = {
      id: "s",
      type: "shape",
      position: { x: 0, y: 0 },
      data: { label: "Ok?", shape: "diamond", color: "#E53E3E" },
    };
    const code = toDsl([shape], []);
    expect(code).toBe("Ok? [shape: diamond, color: red]");
    expect(parse(code).diagram.nodes[0].props).toEqual({
      shape: "diamond",
      color: "red",
    });
  });
});
