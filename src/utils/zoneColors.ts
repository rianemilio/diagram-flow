import type { ColorMode } from "../types/diagram";

const tint = (color: string, percent: number) =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`;

// How a zone of the given color is painted under each colorMode: pastel
// tints it lightly, bold tints it strongly and fills its label tab,
// outline keeps only the border.
export function zoneColors(color: string, mode: ColorMode) {
  const plainTab = {
    tabBackground: "var(--color-panel)",
    tabText: "var(--color-fg)",
  };
  if (mode === "bold")
    return { fill: tint(color, 25), tabBackground: color, tabText: "#ffffff" };
  if (mode === "outline") return { fill: "transparent", ...plainTab };
  return { fill: tint(color, 8), ...plainTab };
}
