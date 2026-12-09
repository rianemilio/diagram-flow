import type {
  AppNode,
  ServiceNodeData,
  ServiceNodeType,
  ShapeNodeData,
  ShapeNodeType,
  ZoneNodeData,
} from "../../types/diagram";
import { useUpdateNodeData } from "../../hooks/useUpdateNodeData";
import { SHAPES, type Shape } from "../../utils/shapes";
import { Select } from "../ui/Select";
import { ColorSwatches, Field, TextField } from "./fields";
import { IconInfo } from "./IconInfo";

const SHAPE_OPTIONS = Object.entries(SHAPES).map(([value, label]) => ({
  value: value as Shape,
  label,
}));

const ShapeFields = ({ node }: { node: ShapeNodeType }) => {
  const update = useUpdateNodeData<ShapeNodeData>(node.id);
  return (
    <>
      <Field label="Forma">
        <Select
          value={node.data.shape}
          options={SHAPE_OPTIONS}
          onChange={(shape) => update({ shape })}
        />
      </Field>
      <Field label="Cor">
        <ColorSwatches
          value={node.data.color}
          onChange={(color) => update({ color })}
          allowDefault
        />
      </Field>
    </>
  );
};

const ServiceFields = ({ node }: { node: ServiceNodeType }) => {
  const update = useUpdateNodeData<ServiceNodeData>(node.id);
  return (
    <Field label="Ícone">
      <IconInfo
        // A fresh picker for each node.
        key={node.id}
        icon={node.data.icon}
        onChange={(icon) => update({ icon })}
      />
    </Field>
  );
};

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
      {node.type === "service" && <ServiceFields node={node} />}
      {node.type === "shape" && <ShapeFields node={node} />}
    </>
  );
};
