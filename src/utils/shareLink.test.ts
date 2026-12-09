import { describe, expect, it } from "vitest";
import { decodeShared, encodeShared, isShareHash } from "./shareLink";
import { emptyDoc } from "../types/doc";
import type { AppNode } from "../types/diagram";

const node: AppNode = {
  id: "a",
  type: "service",
  position: { x: 10, y: 20 },
  data: { label: "API", icon: "aws-lambda" },
  selected: true,
  measured: { width: 72, height: 76 },
};

describe("share links", () => {
  it("round-trips a diagram, without selection or measured sizes", async () => {
    const doc = { ...emptyDoc(), nodes: [node], source: "API > DB" };
    const hash = await encodeShared({ name: "Login", doc });
    expect(isShareHash(hash)).toBe(true);
    expect(hash).toMatch(/^#d=[\w-]+$/);

    const shared = await decodeShared(hash);
    expect(shared?.name).toBe("Login");
    expect(shared?.doc.source).toBe("API > DB");
    expect(shared?.doc.nodes).toEqual([
      { id: "a", type: "service", position: { x: 10, y: 20 }, data: node.data },
    ]);
  });

  it("rejects broken or malformed links", async () => {
    expect(await decodeShared("#d=not-really-deflate")).toBeNull();
    expect(await decodeShared("#other")).toBeNull();
    const bad = await encodeShared({
      name: "x",
      doc: { ...emptyDoc(), diagramType: "pie" as never },
    });
    expect(await decodeShared(bad)).toBeNull();
  });

  it("opens readable code links, as an LLM writes them", async () => {
    const code = "title Loja\nUser > API: HTTPS";
    const hash = `#code=${encodeURIComponent(code)}`;
    expect(isShareHash(hash)).toBe(true);
    const shared = await decodeShared(hash);
    expect(shared?.name).toBe("Loja");
    expect(shared?.doc).toMatchObject({ mode: "code", source: code });
  });

  it("leaves untitled code links unnamed and rejects broken ones", async () => {
    expect((await decodeShared("#code=A%20%3E%20B"))?.name).toBe("");
    expect(await decodeShared("#code=%E0%A4%A")).toBeNull();
    expect(await decodeShared("#code=")).toBeNull();
  });
});
