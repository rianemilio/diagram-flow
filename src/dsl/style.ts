import type { DiagramStyle } from "../types/diagram";

export const DEFAULT_STYLE: DiagramStyle = {
  colorMode: "pastel",
  styleMode: "shadow",
  typeface: "clean",
};

// Statement keyword (lower case) -> style key and its allowed values.
const OPTIONS: Record<string, [keyof DiagramStyle, readonly string[]]> = {
  colormode: ["colorMode", ["pastel", "bold", "outline"]],
  stylemode: ["styleMode", ["shadow", "plain", "watercolor"]],
  typeface: ["typeface", ["clean", "mono", "rough"]],
};

export const isStyleKeyword = (keyword: string) => keyword in OPTIONS;

// Applies `typeface rough` and the like; returns an error message for a
// value that is not supported.
export function applyStyle(
  style: DiagramStyle,
  keyword: string,
  value: string,
): string | undefined {
  const [key, allowed] = OPTIONS[keyword];
  if (!allowed.includes(value))
    return `Unknown ${key} "${value}": use ${allowed.join(", ")}`;
  Object.assign(style, { [key]: value });
}

// The statements that recreate a style, leaving defaults out.
export const styleLines = (style: DiagramStyle) =>
  (Object.keys(DEFAULT_STYLE) as (keyof DiagramStyle)[])
    .filter((key) => style[key] !== DEFAULT_STYLE[key])
    .map((key) => `${key} ${style[key]}`);
