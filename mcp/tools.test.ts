import { describe, expect, it } from "vitest";
import {
  diagramLink,
  readDiagramLink,
  searchIcons,
  syntaxGuide,
  validateDiagram,
} from "./tools";

const APP = "http://localhost:5173/";

describe("syntaxGuide", () => {
  it("teaches a type's syntax, with icons where it uses them", () => {
    expect(syntaxGuide("sequence")).toContain("autoNumber on");
    expect(syntaxGuide("architecture")).toContain("search_icons");
    expect(syntaxGuide("flowchart")).not.toContain("## Icons");
  });
});

describe("searchIcons", () => {
  it("finds icons by name or slug, beyond the popular list", () => {
    expect(searchIcons("cloud run", 5)[0]).toEqual({
      slug: "gcp-cloud-run",
      label: "Cloud Run",
      provider: "GCP",
    });
    expect(searchIcons("aws-glue", 5).map((i) => i.slug)).toContain("aws-glue");
  });

  it("writes generic icons by their code slug", () => {
    expect(searchIcons("usuário", 1)[0]).toMatchObject({
      slug: "user",
      provider: "Generic",
    });
  });
});

describe("validateDiagram", () => {
  it("reports syntax errors and unknown icons apart", () => {
    const result = validateDiagram("A [icon: aws-nope]\nG {\n  A > B");
    expect(result.diagramType).toBe("architecture");
    expect(result.errors).toHaveLength(1);
    expect(result.unknownIcons).toEqual([
      { line: 1, message: 'Unknown icon "aws-nope"' },
    ]);
  });
});

describe("diagram links", () => {
  it("round-trips code through a link the app opens", async () => {
    const code = "title Loja\nUser > API";
    const url = await diagramLink(code, "Loja", APP);
    expect(url.startsWith(`${APP}#d=`)).toBe(true);
    expect(await readDiagramLink(url)).toEqual({
      name: "Loja",
      diagramType: "architecture",
      code,
    });
  });

  it("rejects anything that is not a diagram link", async () => {
    expect(await readDiagramLink("http://localhost:5173/")).toBeNull();
    expect(await readDiagramLink(`${APP}#d=broken`)).toBeNull();
  });
});
