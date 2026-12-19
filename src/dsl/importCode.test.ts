import { describe, expect, it } from "vitest";
import { docFromCode, guessType, nameFromFile } from "./importCode";

describe("guessType", () => {
  it("spots sequence statements and blocks", () => {
    expect(guessType("A > B\nactivate B")).toBe("sequence");
    expect(guessType("A > B\nloop [label: retry] {\n}")).toBe("sequence");
    expect(guessType("autoNumber on\nA > B")).toBe("sequence");
  });

  it("spots flowchart shapes, defaulting to architecture", () => {
    expect(guessType("Ok? [shape: diamond]")).toBe("flowchart");
    expect(guessType("API [icon: aws-lambda]\nVPC {\n}")).toBe("architecture");
    expect(guessType("Looping [icon: x]")).toBe("architecture");
  });

  it("spots ER tables by their pk and fk keys", () => {
    expect(guessType("users {\n  id string pk\n}")).toBe("er");
    expect(guessType("posts { id int, user_id int fk }")).toBe("er");
  });

  it("does not take architecture or flowchart names for columns", () => {
    expect(guessType("AWS {\n  Raw JSON [icon: aws-s3]\n}")).toBe(
      "architecture",
    );
    expect(guessType("Steps {\n  Check date [shape: diamond]\n}")).toBe(
      "flowchart",
    );
    expect(guessType("Pipeline {\n  Parse json\n}")).toBe("architecture");
    expect(guessType("users {\n  email\n}")).toBe("architecture");
  });

  it("keeps a text note from turning architecture into a flowchart", () => {
    expect(guessType("API [icon: aws-lambda]\nNote [shape: text]")).toBe(
      "architecture",
    );
    expect(guessType("Note [shape: text]\nOk? [shape: diamond]")).toBe(
      "flowchart",
    );
  });
});

describe("docFromCode", () => {
  it("opens the code in code mode", () => {
    expect(docFromCode("A > B")).toMatchObject({
      diagramType: "architecture",
      mode: "code",
      source: "A > B",
      nodes: [],
    });
  });
});

describe("nameFromFile", () => {
  it("drops the extension", () => {
    expect(nameFromFile("login flow.txt")).toBe("login flow");
    expect(nameFromFile("notes")).toBe("notes");
  });
});
