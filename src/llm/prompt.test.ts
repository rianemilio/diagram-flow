import { describe, expect, it } from "vitest";
import { buildPrompt, extractCode } from "./prompt";
import { POPULAR_ICONS } from "./popularIcons";
import { unknownIcons } from "../components/code/iconCheck";

describe("buildPrompt", () => {
  it("carries the open diagram and ends ready for the request", () => {
    const prompt = buildPrompt("API > DB", "architecture");
    expect(prompt).toContain("```\nAPI > DB\n```");
    expect(prompt).toContain("architecture diagram");
    expect(prompt.trimEnd().endsWith("## Request")).toBe(true);
  });

  it("asks for a new diagram when there is no code", () => {
    expect(buildPrompt("  ", "sequence")).toContain("create it from scratch");
  });

  it("teaches the syntax of the diagram's type", () => {
    expect(buildPrompt("", "sequence")).toContain("autoNumber on");
    expect(buildPrompt("", "flowchart")).toContain("shape: diamond");
  });

  it("lists icons, except for flowcharts", () => {
    expect(buildPrompt("", "architecture")).toContain("aws-lambda");
    expect(buildPrompt("", "flowchart")).not.toContain("## Icons");
  });
});

describe("POPULAR_ICONS", () => {
  it("names only icons the app knows", () => {
    const code = Object.values(POPULAR_ICONS)
      .flat()
      .map((slug) => `N [icon: ${slug}]`)
      .join("\n");
    expect(unknownIcons(code)).toEqual([]);
  });
});

describe("extractCode", () => {
  it("takes the code block out of a reply", () => {
    const reply = "Here it is:\n```text\nA > B\nB > C\n```\nEnjoy.";
    expect(extractCode(reply)).toBe("A > B\nB > C");
  });

  it("keeps a reply that is only code", () => {
    expect(extractCode("  A > B\n")).toBe("A > B");
  });
});

describe("buildPrompt for an ER diagram", () => {
  const prompt = buildPrompt("", "er");

  it("teaches tables and relationships, without icons", () => {
    expect(prompt).toContain("id string pk");
    expect(prompt).toContain("users.team_id > teams.id");
    expect(prompt).not.toContain("## Icons");
  });
});
