import { ARROWS } from "./arrows";
import { parseProps, splitTrailingProps } from "./props";
import {
  LEGEND_POSITIONS,
  type DslLegend,
  type LegendItem,
  type LegendPosition,
  type LegendShape,
} from "./types";

const SHAPES = new Set<string>(["rectangle", "oval", "diamond"]);

type Parsed<T> = { value?: T; error?: string };

// `legend [position: bottom-left] {` opens a legend; anything else is not
// a legend start and yields undefined.
export function parseLegendStart(text: string): Parsed<DslLegend> | undefined {
  if (!text.endsWith("{")) return undefined;
  const { head, props } = splitTrailingProps(text.slice(0, -1));
  if (head.toLowerCase() !== "legend") return undefined;
  const position = (props.position ?? "top-right") as LegendPosition;
  if (!LEGEND_POSITIONS.includes(position))
    return {
      error: `Unknown legend position "${props.position}": use ${LEGEND_POSITIONS.join(", ")}`,
    };
  return { value: { position, items: [] } };
}

// One legend line: `[connection: -->, color: orange, label: Async]`.
export function parseLegendItem(text: string): Parsed<LegendItem> {
  if (!text.startsWith("[") || !text.endsWith("]"))
    return { error: "A legend item is written as [color: red, label: Error]" };
  const { label, color, icon, shape, connection } = parseProps(
    text.slice(1, -1),
  );
  if (!label) return { error: "A legend item needs a label" };
  if (!color && !icon && !shape && !connection)
    return { error: "A legend item needs a connection, color, icon or shape" };
  if (shape && !SHAPES.has(shape))
    return {
      error: `Unknown shape "${shape}": use rectangle, oval or diamond`,
    };
  if (connection && !ARROWS[connection])
    return { error: `Unknown connection "${connection}": use >, --> or -` };
  return {
    value: {
      label,
      color,
      icon,
      shape: shape as LegendShape | undefined,
      connection: connection ? ARROWS[connection] : undefined,
    },
  };
}
