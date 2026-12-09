import { describe, expect, it } from "vitest";
import {
  ALL_CATEGORIES,
  categoriesOf,
  filterIcons,
  iconsForTab,
} from "./paletteFilter";

describe("paletteFilter", () => {
  it("shows generic icons and tech logos under Geral", () => {
    const slugs = iconsForTab("Geral").map((i) => i.slug);
    expect(slugs).toContain("user");
    expect(slugs).toContain("docker");
    expect(slugs).toContain("slack");
    expect(slugs).not.toContain("aws-lambda");
  });

  it("matches the slug written in code", () => {
    const found = filterIcons(iconsForTab("AWS"), "aws-s3", ALL_CATEGORIES);
    expect(found.map((i) => i.slug)).toContain("aws-s3");
  });

  it("lists each tab's categories once, after the catch-all", () => {
    const categories = categoriesOf(iconsForTab("Azure"));
    expect(categories[0]).toBe(ALL_CATEGORIES);
    expect(new Set(categories).size).toBe(categories.length);
  });

  it("filters by category and by label or category text", () => {
    const icons = iconsForTab("Geral");
    const databases = filterIcons(icons, "", "Databases");
    expect(databases.every((i) => i.category === "Databases")).toBe(true);
    expect(
      filterIcons(icons, "redis", ALL_CATEGORIES).map((i) => i.slug),
    ).toEqual(["redis"]);
  });
});
