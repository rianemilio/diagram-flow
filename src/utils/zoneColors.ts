import type { DiagramStyle } from "../types/diagram";

const tint = (color: string, percent: number) =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`;

// Soft, uneven blotches of the color over a faint wash, like paint that
// pooled in places.
const watercolor = (color: string, strength: number) =>
  [
    `radial-gradient(ellipse 60% 55% at 25% 30%, ${tint(color, 2 * strength)}, transparent 70%)`,
    `radial-gradient(ellipse 55% 60% at 75% 70%, ${tint(color, 1.6 * strength)}, transparent 70%)`,
    `radial-gradient(ellipse 40% 35% at 60% 20%, ${tint(color, strength)}, transparent 70%)`,
    tint(color, strength / 2),
  ].join(", ");

// How a zone of the given color is painted: colorMode sets how strong
// (pastel lightly, bold strongly with a filled label tab, outline not at
// all) and styleMode watercolor turns the flat tint into blotches.
export function zoneColors(
  color: string,
  { colorMode, styleMode }: Pick<DiagramStyle, "colorMode" | "styleMode">,
) {
  const plainTab = {
    tabBackground: "var(--color-panel)",
    tabText: "var(--color-fg)",
  };
  if (colorMode === "outline") return { fill: "transparent", ...plainTab };
  const strength = colorMode === "bold" ? 25 : 8;
  const fill =
    styleMode === "watercolor"
      ? watercolor(color, strength)
      : tint(color, strength);
  return colorMode === "bold"
    ? { fill, tabBackground: color, tabText: "#ffffff" }
    : { fill, ...plainTab };
}
