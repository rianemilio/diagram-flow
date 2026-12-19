import { describe, expect, it } from "vitest";
import { parseEr } from "./parser";
import { layoutDiagram } from "../layout";
import { tableSize, HEADER_HEIGHT, ROW_HEIGHT } from "./size";

const code = `
users [color: blue] {
  id string pk
  team_id string fk
}
teams { id string pk, name string }
users.team_id > teams.id: member of
`;

describe("ER layout", () => {
  it("turns tables into table nodes and keeps the joined columns", async () => {
    const { nodes, edges } = await layoutDiagram(parseEr(code).diagram);
    expect(nodes.map((n) => n.type)).toEqual(["table", "table"]);
    const users = nodes.find((n) => n.id === "dsl:users")!;
    expect(users.data).toMatchObject({
      label: "users",
      columns: [
        { name: "id", key: "pk" },
        { name: "team_id", key: "fk" },
      ],
    });
    expect(edges[0].data).toMatchObject({
      arrow: "forward",
      label: "member of",
      sourceColumn: "team_id",
      targetColumn: "id",
    });
  });

  it("keeps tables apart by their real size", async () => {
    const { nodes } = await layoutDiagram(parseEr(code).diagram);
    const [a, b] = nodes;
    const { width } = tableSize("users", [{ name: "id" }, { name: "team_id" }]);
    expect(Math.abs(b.position.x - a.position.x)).toBeGreaterThanOrEqual(width);
  });
});

describe("ER layout of undeclared tables", () => {
  it("draws a table that is only named in a relationship as an empty table", async () => {
    const { nodes } = await layoutDiagram(parseEr("a > b").diagram);
    expect(nodes.map((n) => n.type)).toEqual(["table", "table"]);
    expect(nodes[0].data).toMatchObject({ label: "a", columns: [] });
  });
});

describe("tableSize", () => {
  it("is as tall as its header and rows, with room for an empty table", () => {
    expect(tableSize("t", [{ name: "a" }, { name: "b" }]).height).toBe(
      HEADER_HEIGHT + 2 * ROW_HEIGHT,
    );
    expect(tableSize("t", []).height).toBe(HEADER_HEIGHT + ROW_HEIGHT);
  });

  it("widens for long names and types", () => {
    const narrow = tableSize("t", [{ name: "id", type: "int" }]).width;
    const wide = tableSize("t", [
      { name: "a_very_long_column_name", type: "varchar(255)" },
    ]).width;
    expect(wide).toBeGreaterThan(narrow);
  });
});
