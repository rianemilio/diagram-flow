import type { ArrowDirection } from "../types/diagram";

export type ConnectionStyle = { arrow: ArrowDirection; dashed: boolean };

// Eraser's connection operators.
export const ARROWS: Record<string, ConnectionStyle> = {
  ">": { arrow: "forward", dashed: false },
  "<": { arrow: "backward", dashed: false },
  "<>": { arrow: "both", dashed: false },
  "-": { arrow: "none", dashed: false },
  "--": { arrow: "none", dashed: true },
  "-->": { arrow: "forward", dashed: true },
  "<--": { arrow: "backward", dashed: true },
  "<-->": { arrow: "both", dashed: true },
};
