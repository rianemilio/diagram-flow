import { describe, expect, it } from "vitest";
import { parseEr } from "./parser";
import { columnLine, parseColumn, splitColumns } from "./columns";

const table = (source: string, name: string) =>
  parseEr(source).diagram.nodes.find((n) => n.name === name);

describe("parseColumn", () => {
  it("reads name, type and key", () => {
    expect(parseColumn("id string pk").column).toEqual({
      name: "id",
      type: "string",
      key: "pk",
    });
    expect(parseColumn("name text").column).toEqual({
      name: "name",
      type: "text",
    });
    expect(parseColumn("id").column).toEqual({ name: "id" });
    expect(parseColumn("team_id FK").column).toEqual({
      name: "team_id",
      key: "fk",
    });
  });

  it("rejects stray words and two keys", () => {
    expect(parseColumn("id string pk extra").error).toMatch(/extra/);
    expect(parseColumn("id string pk fk").error).toMatch(/either pk or fk/);
  });

  it("writes back what it read", () => {
    const text = "price decimal(10,2) fk";
    expect(columnLine(parseColumn(text).column!)).toBe(text);
  });
});

describe("splitColumns", () => {
  it("splits on commas but not inside a type", () => {
    expect(splitColumns("id int pk, price decimal(10,2), name")).toEqual([
      "id int pk",
      "price decimal(10,2)",
      "name",
    ]);
  });
});

describe("parseEr: tables", () => {
  it("reads a block of columns, with props on the table", () => {
    const { diagram, errors } = parseEr(
      "users [color: blue] {\n  id string pk // key\n  name string\n}",
    );
    expect(errors).toEqual([]);
    expect(diagram.nodes).toHaveLength(1);
    expect(diagram.nodes[0]).toMatchObject({
      name: "users",
      props: { color: "blue" },
      isGroup: false,
      implicit: false,
      columns: [
        { name: "id", type: "string", key: "pk" },
        { name: "name", type: "string" },
      ],
    });
  });

  it("reads columns written on one line", () => {
    const { errors } = parseEr("posts { id string pk, user_id string fk }");
    expect(errors).toEqual([]);
    expect(
      table("posts { id string pk, user_id string fk }", "posts")?.columns,
    ).toHaveLength(2);
  });

  it("accepts a closing brace at the end of the last column", () => {
    const { errors } = parseEr("t {\n  id pk\n  name string }\nu {}");
    expect(errors).toEqual([]);
  });

  it("reports duplicates and unclosed tables", () => {
    const { errors } = parseEr("a {\n id\n}\na {\n}\nb {\n id");
    expect(errors).toEqual([
      { line: 4, message: '"a" is already defined' },
      { line: 6, message: 'Table "b" is never closed' },
    ]);
  });

  it("reports a bad column on its own line", () => {
    const { errors } = parseEr("a {\n id int pk fk\n}");
    expect(errors).toEqual([
      { line: 2, message: 'Column "id" is either pk or fk, not both' },
    ]);
  });
});

describe("parseEr: relationships", () => {
  const code =
    "users { id string pk\n team_id string fk }\nteams { id string pk }";

  it("joins columns of two tables", () => {
    const { diagram, errors } = parseEr(
      `${code}\nusers.team_id > teams.id: member of`,
    );
    expect(errors).toEqual([]);
    expect(diagram.edges).toEqual([
      expect.objectContaining({
        from: "users",
        to: "teams",
        fromColumn: "team_id",
        toColumn: "id",
        arrow: "forward",
        label: "member of",
      }),
    ]);
    expect(diagram.nodes.map((n) => n.name)).toEqual(["users", "teams"]);
  });

  it("also joins whole tables, creating the ones not declared", () => {
    const { diagram, errors } = parseEr("orders < items");
    expect(errors).toEqual([]);
    expect(diagram.edges[0]).toMatchObject({ from: "orders", to: "items" });
    expect(diagram.edges[0].fromColumn).toBeUndefined();
    expect(diagram.nodes.every((n) => n.implicit)).toBe(true);
  });

  it("reports a column the table does not have, on the relationship's line", () => {
    const { errors } = parseEr(`${code}\nusers.nope - teams.id`);
    expect(errors).toEqual([
      { line: 4, message: 'Table "users" has no column "nope"' },
    ]);
  });

  it("keeps title, style and legend statements working", () => {
    const { diagram, errors } = parseEr(
      "title Shop\ncolorMode bold\nlegend {\n  [color: red, label: Error]\n}\na { id }",
    );
    expect(errors).toEqual([]);
    expect(diagram.title).toBe("Shop");
    expect(diagram.style.colorMode).toBe("bold");
    expect(diagram.legend?.items).toHaveLength(1);
  });
});
