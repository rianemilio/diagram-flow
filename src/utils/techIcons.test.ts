import { describe, expect, it } from "vitest";
import { TECH_ICONS, visibleColor } from "./techIcons";

describe("visibleColor", () => {
  it("keeps brand colors but lightens near-black ones", () => {
    expect(visibleColor("2496ED")).toBe("#2496ED");
    expect(visibleColor("181717")).toBe("#E5E7EB");
  });
});

describe("TECH_ICONS", () => {
  it("has unique slugs that are not cloud-prefixed", () => {
    const slugs = TECH_ICONS.map((i) => i.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.filter((s) => /^(aws|gcp|azure)-/.test(s))).toEqual([]);
  });
});
