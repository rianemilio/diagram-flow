import { getIconList, type CloudIcon } from "../../utils/iconRegistry";
import { GENERIC_ICONS, type GenericIcon } from "../../utils/genericIcons";

export type Tab = "Geral" | "AWS" | "Azure" | "GCP";
export type PaletteIcon = CloudIcon | GenericIcon;

export const ALL_CATEGORIES = "Todas";

const ALL_ICONS = getIconList();

// "Geral" gathers the generic shapes and the technology logos.
export const iconsForTab = (tab: Tab): PaletteIcon[] =>
  tab === "Geral"
    ? [...GENERIC_ICONS, ...ALL_ICONS.filter((i) => i.provider === "Tech")]
    : ALL_ICONS.filter((i) => i.provider === tab);

export const categoriesOf = (icons: PaletteIcon[]) => [
  ALL_CATEGORIES,
  ...Array.from(new Set(icons.map((i) => i.category))).sort(),
];

// A search term matches an icon's label, category or code slug.
export function filterIcons(
  icons: PaletteIcon[],
  term: string,
  category: string,
) {
  const needle = term.toLowerCase();
  return icons.filter(
    (icon) =>
      (category === ALL_CATEGORIES || icon.category === category) &&
      (icon.label.toLowerCase().includes(needle) ||
        icon.category.toLowerCase().includes(needle) ||
        icon.slug.includes(needle)),
  );
}
