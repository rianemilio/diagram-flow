import type { TableColumn } from "../../types/diagram";

// The table's box: the node draws itself at exactly this size, so the
// automatic layout and the canvas agree on it.
export const HEADER_HEIGHT = 32;
export const ROW_HEIGHT = 24;
const MIN_WIDTH = 160;
const CHAR_WIDTH = 7;
// Padding, the key badge and the gap between name and type.
const ROW_EXTRA = 28 + 24 + 16;

export function tableSize(label: string, columns: TableColumn[]) {
  const widest = Math.max(
    label.length * CHAR_WIDTH + 32,
    ...columns.map(
      (c) => (c.name.length + (c.type?.length ?? 0)) * CHAR_WIDTH + ROW_EXTRA,
    ),
  );
  return {
    width: Math.max(MIN_WIDTH, widest),
    height: HEADER_HEIGHT + Math.max(1, columns.length) * ROW_HEIGHT,
  };
}
