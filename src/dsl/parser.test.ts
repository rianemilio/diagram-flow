import { describe, expect, it } from "vitest";
import { parse } from "./parser";

const nodesOf = (source: string) =>
  parse(source).diagram.nodes.map(({ name, isGroup, parent, implicit }) => ({
    name,
    isGroup,
    parent,
    implicit,
  }));
const edgesOf = (source: string) => parse(source).diagram.edges;

describe("parse: nodes and groups", () => {
  it("reads a node with properties", () => {
    const { diagram, errors } = parse("compute [icon: aws-ec2, color: blue]");
    expect(errors).toEqual([]);
    expect(diagram.nodes[0]).toMatchObject({
      name: "compute",
      props: { icon: "aws-ec2", color: "blue" },
      isGroup: false,
    });
  });

  it("nests groups and their nodes", () => {
    const source = `
      VPC Subnet {
        Main Server {
          Server [icon: aws-ec2]
          Data [icon: aws-rds]
        }
      }`;
    expect(nodesOf(source)).toEqual([
      { name: "VPC Subnet", isGroup: true, parent: undefined, implicit: false },
      {
        name: "Main Server",
        isGroup: true,
        parent: "VPC Subnet",
        implicit: false,
      },
      {
        name: "Server",
        isGroup: false,
        parent: "Main Server",
        implicit: false,
      },
      { name: "Data", isGroup: false, parent: "Main Server", implicit: false },
    ]);
  });

  it("reads group properties before the brace", () => {
    const [group] = parse("VPC [color: green] {\n}").diagram.nodes;
    expect(group).toMatchObject({ isGroup: true, props: { color: "green" } });
  });

  it("keeps commas, colons and brackets inside quoted values", () => {
    const [node] = parse('web [label: "web-01, 10.0.0.1: [primary]"]').diagram
      .nodes;
    expect(node.props.label).toBe("web-01, 10.0.0.1: [primary]");
  });

  it("accepts quoted names with reserved characters", () => {
    expect(
      nodesOf('User > "https://localhost:8080": GET').map((n) => n.name),
    ).toEqual(["User", "https://localhost:8080"]);
  });

  it("ignores comments, except inside quotes", () => {
    const { diagram } = parse('// header\nA [label: "http://x"] // trailing');
    expect(diagram.nodes).toHaveLength(1);
    expect(diagram.nodes[0].props.label).toBe("http://x");
  });
});

describe("parse: connections", () => {
  it.each([
    [">", "forward", false],
    ["<", "backward", false],
    ["<>", "both", false],
    ["-", "none", false],
    ["--", "none", true],
    ["-->", "forward", true],
    ["<--", "backward", true],
    ["<-->", "both", true],
  ])("reads A %s B", (op, arrow, dashed) => {
    expect(edgesOf(`A ${op} B`)[0]).toMatchObject({
      from: "A",
      to: "B",
      arrow,
      dashed,
    });
  });

  it("does not split hyphenated names", () => {
    expect(edgesOf("web-01 > db-01")[0]).toMatchObject({
      from: "web-01",
      to: "db-01",
    });
  });

  it("reads operators without spaces when they contain an arrow", () => {
    expect(edgesOf("A>B")[0]).toMatchObject({ from: "A", to: "B" });
  });

  it("fans out one-to-many and chains", () => {
    expect(edgesOf("Server > W1, W2").map((e) => `${e.from}>${e.to}`)).toEqual([
      "Server>W1",
      "Server>W2",
    ]);
    expect(edgesOf("A > B > C").map((e) => `${e.from}>${e.to}`)).toEqual([
      "A>B",
      "B>C",
    ]);
  });

  it("reads a label and connection properties after the colon", () => {
    expect(
      edgesOf("Storage > Server: Cache Hit [color: green]")[0],
    ).toMatchObject({
      label: "Cache Hit",
      props: { color: "green" },
    });
    expect(edgesOf("A > B: [connectorStyle: arc]")[0]).toMatchObject({
      label: undefined,
      props: { connectorStyle: "arc" },
    });
  });

  it("applies trailing brackets without a colon to the node", () => {
    const { diagram } = parse("Storage > Server [color: green]");
    expect(diagram.edges[0].props).toEqual({});
    expect(diagram.nodes[1].props).toEqual({ color: "green" });
  });

  it("creates undeclared nodes in the current group", () => {
    expect(nodesOf("G {\n  A > B\n}")).toEqual([
      { name: "G", isGroup: true, parent: undefined, implicit: false },
      { name: "A", isGroup: false, parent: "G", implicit: true },
      { name: "B", isGroup: false, parent: "G", implicit: true },
    ]);
  });

  it("lets a later declaration place an implicit node", () => {
    const nodes = nodesOf("A > B\nG {\n  B [icon: aws-s3]\n}");
    expect(nodes.find((n) => n.name === "B")).toMatchObject({
      parent: "G",
      implicit: false,
    });
  });
});

describe("parse: diagram statements", () => {
  it("reads title and direction", () => {
    const { diagram } = parse("title Checkout service\ndirection down");
    expect(diagram).toMatchObject({
      title: "Checkout service",
      direction: "down",
    });
  });

  it("applies connectorStyle to the connections after it", () => {
    const edges = edgesOf("A > B\nconnectorStyle straight\nB > C");
    expect(edges.map((e) => e.props.connectorStyle)).toEqual([
      undefined,
      "straight",
    ]);
  });

  it("reads the diagram style, defaulting what is not set", () => {
    const { diagram, errors } = parse("colorMode bold\ntypeface rough");
    expect(errors).toEqual([]);
    expect(diagram.nodes).toEqual([]);
    expect(diagram.style).toEqual({
      colorMode: "bold",
      styleMode: "shadow",
      typeface: "rough",
    });
  });

  it("reports unsupported style values", () => {
    expect(parse("styleMode sketch").errors).toEqual([
      {
        line: 1,
        message: 'Unknown styleMode "sketch": use shadow, plain, watercolor',
      },
    ]);
  });
});

describe("parse: errors", () => {
  it("reports duplicate names with their line", () => {
    expect(parse("A\nA").errors).toEqual([
      { line: 2, message: '"A" is already defined' },
    ]);
  });

  it("reports unbalanced braces", () => {
    expect(parse("}").errors[0]).toMatchObject({ line: 1 });
    expect(parse("G {\nA").errors).toEqual([
      { line: 1, message: 'Group "G" is never closed' },
    ]);
  });

  it("reports a bad direction and keeps parsing", () => {
    const { diagram, errors } = parse("direction sideways\nA > B");
    expect(errors[0].line).toBe(1);
    expect(diagram.edges).toHaveLength(1);
  });

  it("reports a connection with a missing side", () => {
    expect(parse("A > ").errors[0].line).toBe(1);
  });
});

describe("parse: legend", () => {
  it("reads the position and every kind of item", () => {
    const { diagram, errors } = parse(`
      legend [position: bottom-left] {
        [connection: -->, color: orange, label: Async]
        [icon: aws-lambda, label: Lambda]
        [shape: diamond, label: Decision]
      }
      A > B`);
    expect(errors).toEqual([]);
    expect(diagram.legend).toEqual({
      position: "bottom-left",
      items: [
        {
          label: "Async",
          color: "orange",
          connection: { arrow: "forward", dashed: true },
        },
        { label: "Lambda", icon: "aws-lambda" },
        { label: "Decision", shape: "diamond" },
      ],
    });
    expect(diagram.nodes.map((n) => n.name)).toEqual(["A", "B"]);
  });

  it("defaults to the top right", () => {
    const { diagram } = parse("legend {\n[color: red, label: Error]\n}");
    expect(diagram.legend?.position).toBe("top-right");
  });

  it("reports bad items without turning them into nodes", () => {
    const { diagram, errors } = parse(`legend [position: middle] {
      [label: Nothing]
      Server
    }`);
    expect(errors.map((e) => e.line)).toEqual([1, 2, 3]);
    expect(diagram.nodes).toEqual([]);
  });

  it("reports a legend that is never closed", () => {
    const { errors } = parse("legend {\n[color: red, label: Error]");
    expect(errors).toEqual([
      { line: 1, message: "The legend is never closed" },
    ]);
  });

  it("still reads a node named legend when quoted", () => {
    expect(nodesOf('"legend" {\n}')[0]?.name).toBe("legend");
  });
});

describe("parse: shapes", () => {
  it("accepts known shapes and reports unknown ones on their line", () => {
    const { diagram, errors } = parse(
      "Start [shape: oval]\nCheck [shape: circle]\nStart > Done [shape: diamond]",
    );
    expect(diagram.nodes.map((n) => n.props.shape)).toEqual([
      "oval",
      "circle",
      "diamond",
    ]);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ line: 2 });
    expect(errors[0].message).toContain('Unknown shape "circle"');
  });
});
