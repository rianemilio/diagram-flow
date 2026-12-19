import type { AppEdge, ArrowDirection, TableColumn } from "../../types/diagram";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { colorToName } from "../../dsl/colors";
import { editRelation } from "../../hooks/useErEditing";
import { LINES } from "../panel/connectionOptions";
import { ColorSwatches, Field, OptionGroup, TextField } from "../panel/fields";
import { Select } from "../ui/Select";

const CARDINALITIES: {
  value: ArrowDirection;
  label: string;
  title: string;
}[] = [
  { value: "forward", label: "N:1", title: "Muitos para um (>)" },
  { value: "backward", label: "1:N", title: "Um para muitos (<)" },
  { value: "none", label: "1:1", title: "Um para um (-)" },
  { value: "both", label: "N:N", title: "Muitos para muitos (<>)" },
];

const WHOLE_TABLE = "";
// One instance: a selector returning a new array each call never settles.
const NO_COLUMNS: TableColumn[] = [];

type EndProps = {
  title: string;
  tableId: string;
  value: string | undefined;
  onChange: (column: string | undefined) => void;
};

// Which column of a table a relationship end joins, or the table itself.
function ColumnSelect({ title, tableId, value, onChange }: EndProps) {
  const columns = useDiagramStore((s) => {
    const table = s.nodes.find((n) => n.id === tableId);
    return table?.type === "table" ? table.data.columns : NO_COLUMNS;
  });
  const names = columns.map((c) => c.name);
  // A column the table no longer has stays selectable until changed.
  const options = [
    { value: WHOLE_TABLE, label: "(tabela inteira)" },
    ...[...new Set([...names, ...(value ? [value] : [])])].map((name) => ({
      value: name,
      label: name,
    })),
  ];
  return (
    <Field label={title}>
      <Select
        value={value ?? WHOLE_TABLE}
        options={options}
        onChange={(next) => onChange(next || undefined)}
      />
    </Field>
  );
}

// A relationship's properties; each change rewrites its line in the code.
export function RelationProperties({ edge }: { edge: AppEdge }) {
  const data = edge.data!;
  const label = data.label ?? "";
  return (
    <>
      <Field label="Cardinalidade">
        <OptionGroup
          options={CARDINALITIES}
          value={data.arrow}
          onChange={(arrow) => editRelation(edge.id, { arrow })}
        />
      </Field>
      <ColumnSelect
        title="Coluna de origem"
        tableId={edge.source}
        value={data.sourceColumn}
        onChange={(column) =>
          editRelation(edge.id, { fromColumn: column ?? null })
        }
      />
      <ColumnSelect
        title="Coluna de destino"
        tableId={edge.target}
        value={data.targetColumn}
        onChange={(column) =>
          editRelation(edge.id, { toColumn: column ?? null })
        }
      />
      <Field label="Rótulo">
        <TextField
          key={`${edge.id}:${label}`}
          value={label}
          placeholder="Ex.: pertence a"
          onCommit={(next) => editRelation(edge.id, { label: next || null })}
        />
      </Field>
      <Field label="Linha">
        <OptionGroup
          options={[...LINES]}
          value={data.dashed ? "dashed" : "solid"}
          onChange={(line) =>
            editRelation(edge.id, { dashed: line === "dashed" })
          }
        />
      </Field>
      <Field label="Cor">
        <ColorSwatches
          allowDefault
          value={data.color}
          onChange={(color) =>
            editRelation(edge.id, { color: color ? colorToName(color) : null })
          }
        />
      </Field>
    </>
  );
}
