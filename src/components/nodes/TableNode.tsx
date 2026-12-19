import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import type { TableColumn, TableNodeType } from "../../types/diagram";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { useIsRough } from "../../hooks/useIsRough";
import { HEADER_HEIGHT, ROW_HEIGHT, tableSize } from "../../dsl/er/size";
import { zoneColors } from "../../utils/zoneColors";
import { NodeHandles } from "./NodeHandles";
import { InlineLabel } from "./InlineLabel";
import { editTable, useIsErFreeform } from "../../hooks/useErEditing";
import { RoughBox } from "./RoughBox";

const KEY_STYLE = { pk: "text-amber-500", fk: "text-sky-500" } as const;

function Row({ column }: { column: TableColumn }) {
  return (
    <div
      className="flex items-center gap-2 px-3 text-xs border-t border-line"
      style={{ height: ROW_HEIGHT }}
    >
      <span
        className={`w-6 shrink-0 text-[9px] font-bold ${column.key ? KEY_STYLE[column.key] : ""}`}
      >
        {column.key?.toUpperCase()}
      </span>
      <span className="text-fg font-medium whitespace-nowrap">
        {column.name}
      </span>
      <span className="ml-auto pl-4 text-fg-subtle whitespace-nowrap">
        {column.type}
      </span>
    </div>
  );
}

// An ER table: its name over one row per column.
export const TableNode = memo(
  ({ id, data, isConnectable }: NodeProps<TableNodeType>) => {
    const rough = useIsRough();
    const editable = useIsErFreeform();
    const style = useDiagramStore((s) => s.style);
    const { width, height } = tableSize(data.label, data.columns);
    const header = data.color
      ? zoneColors(data.color, style)
      : { fill: "var(--color-card-hover)", tabBackground: undefined };
    // Bold color mode fills the header; the others tint it.
    const headerStyle = header.tabBackground?.startsWith("#")
      ? { background: header.tabBackground, color: header.tabText }
      : { background: header.fill };

    return (
      <div
        className={`relative group rounded-md bg-card border node-surface shadow-lg ${rough ? "border-transparent" : "border-line-strong"}`}
        style={{ width, height }}
      >
        {rough && <RoughBox id={id} color="var(--color-fg-muted)" />}
        <div
          className="flex items-center justify-center rounded-t-md text-xs font-semibold text-fg whitespace-nowrap"
          style={{ height: HEADER_HEIGHT, ...headerStyle }}
        >
          <InlineLabel
            value={data.label}
            onCommit={(name) => editTable(id, { name })}
            editable={editable}
            inputClassName="text-xs font-semibold text-fg text-center"
          />
        </div>
        {data.columns.map((column) => (
          <Row key={column.name} column={column} />
        ))}
        <NodeHandles connectable={isConnectable} />
      </div>
    );
  },
);
