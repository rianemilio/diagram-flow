import type { AppNode, ZoneNodeData } from "../../types/diagram";
import { useUpdateNodeData } from "../../hooks/useUpdateNodeData";
import { ColorSwatches, Field, TextField } from "./fields";

export const NodeProperties = ({ node }: { node: AppNode }) => {
  const update = useUpdateNodeData<ZoneNodeData>(node.id);

  return (
    <>
      <Field label="Nome">
        <TextField
          key={`${node.id}:${node.data.label}`}
          value={node.data.label}
          onCommit={(label) => label && update({ label })}
        />
      </Field>
      {node.type === "zone" && (
        <Field label="Cor">
          <ColorSwatches
            value={node.data.color}
            onChange={(color) => color && update({ color })}
          />
        </Field>
      )}
    </>
  );
};
