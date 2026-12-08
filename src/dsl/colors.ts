// Color names usable in code, e.g. [color: blue]. The first five match the
// canvas palette, so colors survive a round trip between canvas and code.
const NAMED: Record<string, string> = {
  yellow: "#D69E2E",
  green: "#38A169",
  blue: "#3182CE",
  red: "#E53E3E",
  purple: "#805AD5",
  orange: "#DD6B20",
  pink: "#D53F8C",
  teal: "#319795",
  gray: "#718096",
  grey: "#718096",
};

const NAME_BY_HEX = Object.fromEntries(
  Object.entries(NAMED).map(([name, hex]) => [hex.toLowerCase(), name]),
);

export const colorToHex = (value: string) =>
  NAMED[value.toLowerCase()] ?? value;

export const colorToName = (hex: string) =>
  NAME_BY_HEX[hex.toLowerCase()] ?? hex;
