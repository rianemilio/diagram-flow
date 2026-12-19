import { describe, expect, it } from "vitest";
import {
  appendRelation,
  appendTable,
  removeRelation,
  removeTable,
  updateRelation,
  updateTable,
} from "./edit";
import { parseEr } from "./parser";

const code = `title Shop
users [color: blue] {
  id string pk
  team_id string fk
}
teams { id string pk, name string }

users.team_id > teams.id: member of
users.id < posts.user_id`;

const tables = (source: string) =>
  parseEr(source).diagram.nodes.map((n) => [n.name, n.columns?.length]);

describe("appendTable", () => {
  it("adds a table with a key, numbering the name", () => {
    const one = appendTable("");
    expect(one).toBe("table_1 {\n  id string pk\n}\n");
    expect(tables(appendTable(one))).toEqual([
      ["table_1", 1],
      ["table_2", 1],
    ]);
  });
});

describe("updateTable", () => {
  it("rewrites the block with new columns, keeping the rest", () => {
    const out = updateTable(code, "users", {
      columns: [{ name: "id", type: "uuid", key: "pk" }],
    });
    expect(out).toContain("users [color: blue] {\n  id uuid pk\n}");
    expect(out).toContain("teams { id string pk, name string }");
    expect(parseEr(out).errors.map((e) => e.message)).toEqual([
      'Table "users" has no column "team_id"',
    ]);
  });

  it("expands a one-line table when it is edited", () => {
    const out = updateTable(code, "teams", { color: "green" });
    expect(out).toContain(
      "teams [color: green] {\n  id string pk\n  name string\n}",
    );
  });

  it("clears a color", () => {
    expect(updateTable(code, "users", { color: null })).toContain(
      "users {\n  id string pk",
    );
  });

  it("renames a table everywhere it is used", () => {
    const out = updateTable(code, "users", { name: "people" });
    expect(out).toContain("people [color: blue] {");
    expect(out).toContain("people.team_id > teams.id: member of");
    expect(out).toContain("people.id < posts.user_id");
    expect(parseEr(out).errors).toEqual([]);
  });

  it("refuses a name another table has, or an empty one", () => {
    expect(updateTable(code, "users", { name: "teams" })).toBe(code);
    expect(updateTable(code, "users", { name: "  " })).toBe(code);
    expect(updateTable(code, "nope", { name: "x" })).toBe(code);
  });

  it("gives a table only named in a relationship its block when edited", () => {
    const out = updateTable(code, "posts", {
      columns: [{ name: "user_id", key: "fk" }],
    });
    expect(out.trimEnd().endsWith("posts {\n  user_id fk\n}")).toBe(true);
    expect(parseEr(out).errors).toEqual([]);
  });
});

describe("removeTable", () => {
  it("drops the block and the relationships that use it", () => {
    const out = removeTable(code, "users");
    expect(tables(out)).toEqual([["teams", 2]]);
    expect(out).not.toContain("users");
    expect(parseEr(out).errors).toEqual([]);
  });

  it("keeps the other relationships on a shared line", () => {
    const out = removeTable("a > b, c\nb { id }", "b");
    expect(out.split("\n")[0]).toBe("a > c");
  });
});

describe("relationships", () => {
  it("adds a relationship between two tables", () => {
    expect(appendRelation("a { id }\nb { id }", "a", "b")).toContain("a > b\n");
  });

  it("changes the label, cardinality and color of one relationship", () => {
    const out = updateRelation(code, 0, {
      label: "belongs to",
      arrow: "none",
      color: "red",
    });
    expect(out).toContain("users.team_id - teams.id: belongs to [color: red]");
    expect(out).toContain("users.id < posts.user_id");
  });

  it("moves a relationship to other columns, or to the whole table", () => {
    const out = updateRelation(code, 1, { fromColumn: null, toColumn: "x" });
    expect(out).toContain("users < posts.x");
  });

  it("does not lose the other ends of a fan-out line", () => {
    const out = updateRelation("a > b, c\nb { id }", 1, { label: "x" });
    expect(out.split("\n").slice(0, 2)).toEqual(["a > b", "a > c: x"]);
  });

  it("removes one relationship by its order", () => {
    const out = removeRelation(code, 0);
    expect(parseEr(out).diagram.edges).toHaveLength(1);
    expect(out).not.toContain("member of");
  });

  it("ignores a relationship that does not exist", () => {
    expect(updateRelation(code, 9, { label: "x" })).toBe(code);
    expect(removeRelation(code, 9)).toBe(code);
  });
});
