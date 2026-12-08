import type { AppEdge, ArrowDirection, EdgePath } from "../../types/diagram";
import { useUpdateEdgeData } from "../../hooks/useUpdateEdgeData";
import { DEFAULT_EDGE_DATA } from "../../utils/edgeStyle";
import { ColorSwatches, Field, OptionGroup, TextField } from "./fields";

const ARROWS: { value: ArrowDirection; label: string; title: string }[] = [
  { value: "forward", label: "→", title: "Origem para destino (>)" },
  { value: "backward", label: "←", title: "Destino para origem (<)" },
  { value: "both", label: "↔", title: "Bidirecional (<>)" },
  { value: "none", label: "—", title: "Sem seta (-)" },
];

const PATHS: { value: EdgePath; label: string; title: string }[] = [
  { value: "elbow", label: "Cotovelo", title: "Ângulos retos" },
  { value: "straight", label: "Reta", title: "Linha reta" },
  { value: "arc", label: "Curva", title: "Curva suave" },
];

const LINES = [
  { value: "solid", label: "Sólida", title: "Linha sólida" },
  { value: "dashed", label: "Tracejada", title: "Linha tracejada (--)" },
] as const;

export const EdgeProperties = ({ edge }: { edge: AppEdge }) => {
  const update = useUpdateEdgeData(edge.id);
  const data = edge.data ?? DEFAULT_EDGE_DATA;
  const label = data.label ?? "";

  return (
    <>
      <Field label="Rótulo">
        <TextField
          key={`${edge.id}:${label}`}
          value={label}
          placeholder="Ex.: HTTPS"
          onCommit={(next) => update({ label: next || undefined })}
        />
      </Field>
      <Field label="Seta">
        <OptionGroup
          options={ARROWS}
          value={data.arrow}
          onChange={(arrow) => update({ arrow })}
        />
      </Field>
      <Field label="Linha">
        <OptionGroup
          options={[...LINES]}
          value={data.dashed ? "dashed" : "solid"}
          onChange={(line) => update({ dashed: line === "dashed" })}
        />
      </Field>
      <Field label="Trajeto">
        <OptionGroup
          options={PATHS}
          value={data.path}
          onChange={(path) => update({ path })}
        />
      </Field>
      <Field label="Cor">
        <ColorSwatches
          allowDefault
          value={data.color}
          onChange={(color) => update({ color })}
        />
      </Field>
    </>
  );
};
