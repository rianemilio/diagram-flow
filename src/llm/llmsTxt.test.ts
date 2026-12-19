import { describe, expect, it } from "vitest";
import { buildLlmsTxt } from "./llmsTxt";
import { decodeShared } from "../utils/shareLink";

const APP = "https://example.github.io/diagram-flow/";

describe("buildLlmsTxt", () => {
  const text = buildLlmsTxt(APP);

  it("teaches every diagram type and the icons", () => {
    expect(text).toContain("## Architecture syntax");
    expect(text).toContain("## Flowchart syntax");
    expect(text).toContain("## Sequence syntax");
    expect(text).toContain("## Entity relationship syntax");
    expect(text).toContain("aws-lambda");
  });

  it("shows a link the app really opens", async () => {
    const example = text.match(/^https:\S+#code=title\S+$/m)![0];
    expect(example.startsWith(`${APP}#code=`)).toBe(true);
    const shared = await decodeShared(example.slice(example.indexOf("#")));
    expect(shared?.name).toBe("Shop");
  });
});
