import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { ServiceNodeType } from "../../types/diagram";
import { iconRegistry } from "../../utils/iconRegistry";
import { genericIconById } from "../../utils/genericIcons";

export const ServiceNode = memo(({ data }: NodeProps<ServiceNodeType>) => {
  const iconData = iconRegistry[data.icon];
  const generic = genericIconById[data.icon];

  return (
    <div className="flex flex-col items-center justify-center gap-2 group">
      <Handle
        type="target"
        position={Position.Left}
        className="w-2 h-2 bg-gray-500 border-none opacity-0 group-hover:opacity-100 transition-opacity"
      />

      <div className="p-2 rounded-md bg-[#252525] border border-gray-700 shadow-lg group-hover:border-blue-500 transition-all cursor-pointer flex items-center justify-center w-12 h-12">
        {iconData ? (
          <img
            src={iconData.url}
            alt={data.label}
            className="w-full h-full object-contain"
          />
        ) : generic ? (
          <generic.Icon className={`w-7 h-7 ${generic.colorClass}`} />
        ) : (
          <div className="w-full h-full bg-gray-600 rounded-full flex items-center justify-center text-[8px] text-white">
            N/A
          </div>
        )}
      </div>

      <span className="text-xs text-gray-300 font-medium whitespace-nowrap">
        {data.label}
      </span>

      <Handle
        type="source"
        position={Position.Right}
        className="w-2 h-2 bg-gray-500 border-none opacity-0 group-hover:opacity-100 transition-opacity"
      />
    </div>
  );
});
