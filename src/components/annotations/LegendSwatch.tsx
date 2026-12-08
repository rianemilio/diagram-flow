import type { ConnectionStyle } from "../../dsl/arrows";
import type { LegendItem, LegendShape } from "../../dsl/types";
import { colorToHex } from "../../dsl/colors";
import { DEFAULT_EDGE_COLORS } from "../../utils/edgeStyle";
import { useTheme } from "../../hooks/useTheme";
import { iconFromCode } from "../../utils/genericIcons";
import { ServiceIcon } from "../nodes/ServiceIcon";

const SHAPE_CLASS: Record<LegendShape, string> = {
  rectangle: "w-5 h-3.5 rounded-sm",
  oval: "w-5 h-3.5 rounded-full",
  diamond: "w-3 h-3 rotate-45",
};

function ConnectionSample({
  style,
  color,
}: {
  style: ConnectionStyle;
  color: string;
}) {
  const head = (x: number, dir: 1 | -1) => (
    <polygon
      points={`${x},5 ${x - 6 * dir},1.5 ${x - 6 * dir},8.5`}
      fill={color}
    />
  );
  return (
    <svg width="32" height="10" viewBox="0 0 32 10">
      <line
        x1="2"
        y1="5"
        x2="30"
        y2="5"
        stroke={color}
        strokeWidth="1.5"
        strokeDasharray={style.dashed ? "4 3" : undefined}
      />
      {(style.arrow === "forward" || style.arrow === "both") && head(31, 1)}
      {(style.arrow === "backward" || style.arrow === "both") && head(1, -1)}
    </svg>
  );
}

// The sample drawn next to a legend label.
export function LegendSwatch({ item }: { item: LegendItem }) {
  const theme = useTheme((s) => s.theme);
  const color = item.color ? colorToHex(item.color) : undefined;
  const fallback = DEFAULT_EDGE_COLORS[theme];
  if (item.connection)
    return (
      <ConnectionSample
        style={item.connection}
        color={color ?? fallback}
      />
    );
  if (item.icon)
    return (
      <span className="w-5 h-5 flex items-center justify-center">
        <ServiceIcon icon={iconFromCode(item.icon)} label={item.label} />
      </span>
    );
  if (item.shape)
    return (
      <span
        className={`border-2 ${SHAPE_CLASS[item.shape]}`}
        style={{ borderColor: color ?? fallback }}
      />
    );
  return (
    <span className="w-3.5 h-3.5 rounded-sm" style={{ background: color }} />
  );
}
