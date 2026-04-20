import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { SiPostgresql, SiRedis } from "react-icons/si";
import { FaAws } from "react-icons/fa";
import type { ServiceNodeType } from "../../types/diagram";

const iconMap: Record<string, React.ReactNode> = {
  FaAws: <FaAws className="text-[#FF9900] w-8 h-8" />,
  SiPostgresql: <SiPostgresql className="text-blue-400 w-8 h-8" />,
  SiRedis: <SiRedis className="text-red-500 w-8 h-8" />,
};

export const ServiceNode = memo(({ data }: NodeProps<ServiceNodeType>) => {
  return (
    <div className="flex flex-col items-center justify-center gap-2 group">
      <Handle
        type="target"
        position={Position.Left}
        className="w-2 h-2 bg-gray-500 border-none group-hover:bg-blue-400 transition-colors"
      />

      <div className="p-2 rounded-md bg-[#252525] border border-gray-700 shadow-lg group-hover:border-gray-500 transition-all cursor-pointer">
        {iconMap[data.icon] || (
          <div className="w-8 h-8 bg-gray-500 rounded-full" />
        )}
      </div>

      <span className="text-xs text-gray-300 font-medium">{data.label}</span>

      <Handle
        type="source"
        position={Position.Right}
        className="w-2 h-2 bg-gray-500 border-none group-hover:bg-blue-400 transition-colors"
      />
    </div>
  );
});
