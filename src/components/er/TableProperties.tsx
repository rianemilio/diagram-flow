import type { TableColumn, TableNodeType } from "../../types/diagram";
import { colorToName } from "../../dsl/colors";
import { editTable, tableNameOf } from "../../hooks/useErEditing";
import { ColorSwatches, Field, TextField } from "../panel/fields";

const KEYS: (TableColumn["key"] | undefined)[] = [undefined, "pk", "fk"];
const nextKey = (key: TableColumn["key"]) =>
  KEYS[(KEYS.indexOf(key) + 1) % KEYS.length];

// Columns are written as words, so a name or type cannot hold spaces.
const word = (text: string) => text.trim().replace(/\s+/g, "_");

type RowProps = {
  column: TableColumn;
  rowKey: string;
  onChange: (column: TableColumn) => void;
  onRemove: () => void;
};

function ColumnRow({ column, rowKey, onChange, onRemove }: RowProps) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex-1 min-w-0">
        <TextField
          key={`${rowKey}:n:${column.name}`}
          value={column.name}
          onCommit={(name) =>
            word(name) && onChange({ ...column, name: word(name) })
          }
        />
      </div>
      <div className="w-16 shrink-0">
        <TextField
          key={`${rowKey}:t:${column.type}`}
          value={column.type ?? ""}
          placeholder="tipo"
          onCommit={(type) =>
            onChange({ ...column, type: word(type) || undefined })
          }
        />
      </div>
      <button
        title="Chave: nenhuma, primária (pk) ou estrangeira (fk)"
        onClick={() => onChange({ ...column, key: nextKey(column.key) })}
        className="w-7 shrink-0 py-1.5 text-[10px] font-bold rounded border border-line text-fg-muted hover:bg-card-hover"
      >
        {column.key?.toUpperCase() ?? "—"}
      </button>
      <button
        title="Remover coluna"
        onClick={onRemove}
        className="w-5 shrink-0 text-fg-subtle hover:text-red-400"
      >
        ×
      </button>
    </div>
  );
}

// A table's properties; each change rewrites its block in the code.
export function TableProperties({ node }: { node: TableNodeType }) {
  const { color, columns } = node.data;
  const setColumns = (next: TableColumn[]) =>
    editTable(node.id, { columns: next });
  const taken = new Set(columns.map((c) => c.name));
  const fresh = () => {
    let n = columns.length + 1;
    while (taken.has(`column_${n}`)) n++;
    return `column_${n}`;
  };

  return (
    <>
      <Field label="Nome">
        <TextField
          key={node.id}
          value={tableNameOf(node.id)}
          onCommit={(name) => editTable(node.id, { name })}
        />
      </Field>
      <Field label="Cor">
        <ColorSwatches
          allowDefault
          value={color}
          onChange={(next) =>
            editTable(node.id, { color: next ? colorToName(next) : null })
          }
        />
      </Field>
      <Field label="Colunas">
        <div className="flex flex-col gap-1">
          {columns.map((column, i) => (
            <ColumnRow
              key={i}
              rowKey={`${node.id}:${i}`}
              column={column}
              onChange={(next) =>
                setColumns(columns.map((c, j) => (j === i ? next : c)))
              }
              onRemove={() => setColumns(columns.filter((_, j) => j !== i))}
            />
          ))}
          <button
            onClick={() =>
              setColumns([...columns, { name: fresh(), type: "string" }])
            }
            className="mt-1 py-1.5 text-xs rounded border border-dashed border-line-strong text-fg-muted hover:text-fg hover:bg-card-hover"
          >
            + Coluna
          </button>
        </div>
      </Field>
    </>
  );
}
