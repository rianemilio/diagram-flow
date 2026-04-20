import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { ZoneNodeType } from "../../types/diagram";

export const ZoneNode = memo(({ data }: NodeProps<ZoneNodeType>) => {
  return (
    <div
      className="w-full h-full rounded-lg relative overflow-hidden"
      style={{
        border: `1.5px solid ${data.color}`,
        backgroundColor: `${data.color}15`,
      }}
    >
      <div
        className="absolute top-0 left-0 px-3 py-1 rounded-br-lg text-xs font-semibold tracking-wider flex items-center gap-2"
        style={{
          backgroundColor: "#1E1E1E",
          color: "#E4E4E7",
          borderRight: `1px solid ${data.color}`,
          borderBottom: `1px solid ${data.color}`,
        }}
      >
        <div
          className="w-2 h-1 rounded-sm"
          style={{ backgroundColor: data.color }}
        />
        {data.label}
      </div>

      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
    </div>
  );
});
