import { describe, expect, it } from "vitest";
import { appendNode } from "./insert";

describe("appendNode", () => {
  it("appends a declaration on its own line", () => {
    expect(appendNode("A > B", "Lambda", "icon: aws-lambda")).toBe(
      "A > B\nLambda [icon: aws-lambda]\n",
    );
    expect(appendNode("", "User", "icon: user")).toBe("User [icon: user]\n");
  });

  it("numbers a name that already exists, even implicitly", () => {
    expect(appendNode("API > DB", "API", "icon: aws-api-gateway")).toContain(
      "API 2 [icon: aws-api-gateway]",
    );
  });
});
