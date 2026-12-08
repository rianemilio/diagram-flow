import { describe, expect, it } from "vitest";
import { TECH_ICONS, isNearBlack } from "./techIcons";

describe("isNearBlack", () => {
  it("flags only logos too dark for the dark canvas", () => {
    expect(isNearBlack("2496ED")).toBe(false);
    expect(isNearBlack("181717")).toBe(true);
  });

  it("gives exactly those logos a dark-theme variant", () => {
    const github = TECH_ICONS.find((i) => i.slug === "github")!;
    const docker = TECH_ICONS.find((i) => i.slug === "docker")!;
    expect(github.darkUrl).toBeDefined();
    expect(docker.darkUrl).toBeUndefined();
  });
});

describe("TECH_ICONS", () => {
  it("has unique slugs that are not cloud-prefixed", () => {
    const slugs = TECH_ICONS.map((i) => i.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.filter((s) => /^(aws|gcp|azure)-/.test(s))).toEqual([]);
  });
});
