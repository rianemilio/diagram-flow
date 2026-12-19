import type { TableColumn } from "../../types/diagram";

const KEYS = new Set(["pk", "fk"]);

// `id string pk` -> { name: "id", type: "string", key: "pk" }. The type
// and the key are both optional, in that order.
export function parseColumn(text: string): {
  column?: TableColumn;
  error?: string;
} {
  const [name, ...rest] = text.trim().split(/\s+/);
  const keys = rest.filter((word) => KEYS.has(word.toLowerCase()));
  const [type, extra] = rest.filter((word) => !KEYS.has(word.toLowerCase()));
  if (extra) return { error: `Unexpected "${extra}" in column "${name}"` };
  if (keys.length > 1)
    return { error: `Column "${name}" is either pk or fk, not both` };
  return {
    column: {
      name,
      ...(type && { type }),
      ...(keys[0] && { key: keys[0].toLowerCase() as "pk" | "fk" }),
    },
  };
}

// The column as code: the inverse of parseColumn.
export const columnLine = ({ name, type, key }: TableColumn) =>
  [name, type, key].filter(Boolean).join(" ");

// Columns share a line when separated by commas, but not the commas
// inside a type such as decimal(10,2).
export const splitColumns = (text: string) =>
  text
    .split(/,(?![^()]*\))/)
    .map((part) => part.trim())
    .filter(Boolean);
