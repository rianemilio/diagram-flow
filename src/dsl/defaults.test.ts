import { describe, expect, it } from "vitest";
import { parse } from "./parser";
import { withTypeDefaults } from "./defaults";

const shapes = (code: string, type: "architecture" | "flowchart") =>
  withTypeDefaults(parse(code).diagram, type).nodes.map((n) => n.props.shape);

const CODE = "G {\n  A\n}\nB [icon: aws-lambda]\nC [shape: diamond]";

describe("withTypeDefaults", () => {
  it("gives bare flowchart nodes the default shape", () => {
    expect(shapes(CODE, "flowchart")).toEqual([
      undefined,
      "rectangle",
      undefined,
      "diamond",
    ]);
  });

  it("leaves architecture diagrams as they are", () => {
    expect(shapes(CODE, "architecture")).toEqual([
      undefined,
      undefined,
      undefined,
      "diamond",
    ]);
  });
});
