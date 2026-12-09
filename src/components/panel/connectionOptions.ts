import type { ArrowDirection } from "../../types/diagram";

// Shared by the connection and sequence message panels.
export const ARROWS: { value: ArrowDirection; label: string; title: string }[] =
  [
    { value: "forward", label: "→", title: "Origem para destino (>)" },
    { value: "backward", label: "←", title: "Destino para origem (<)" },
    { value: "both", label: "↔", title: "Bidirecional (<>)" },
    { value: "none", label: "—", title: "Sem seta (-)" },
  ];

export const LINES = [
  { value: "solid", label: "Sólida", title: "Linha sólida" },
  { value: "dashed", label: "Tracejada", title: "Linha tracejada (--)" },
] as const;
