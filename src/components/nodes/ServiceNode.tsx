import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import type { ServiceNodeData, ServiceNodeType } from "../../types/diagram";
import { useUpdateNodeData } from "../../hooks/useUpdateNodeData";
import { InlineLabel } from "./InlineLabel";
import { NodeHandles } from "./NodeHandles";
import { iconRegistry } from "../../utils/iconRegistry";
import { genericIconById } from "../../utils/genericIcons";

const label = (value: string, onCommit: (label: string) => void) => (
  <InlineLabel
    value={value}
    onCommit={onCommit}
    className="text-xs text-gray-300 font-medium whitespace-nowrap"
    inputClassName="text-xs text-white text-center"
  />
);

export const ServiceNode = memo(({ id, data }: NodeProps<ServiceNodeType>) => {
  const update = useUpdateNodeData<ServiceNodeData>(id);
  const iconData = iconRegistry[data.icon];
  const generic = genericIconById[data.icon];
  const rename = (next: string) => update({ label: next });

  // Without a known icon the node is just its name in a box, like a bare
  // name in diagram code.
  if (!iconData && !generic)
    return (
      <div className="relative px-4 py-2.5 rounded-md bg-[#252525] border border-gray-700 shadow-lg group hover:border-blue-500 transition-all">
        {label(data.label, rename)}
        <NodeHandles />
      </div>
    );

  return (
    <div className="relative flex flex-col items-center justify-center gap-2 group">
      <div className="p-2 rounded-md bg-[#252525] border border-gray-700 shadow-lg group-hover:border-blue-500 transition-all cursor-pointer flex items-center justify-center w-12 h-12">
        {iconData ? (
          <img
            src={iconData.url}
            alt={data.label}
            className="w-full h-full object-contain"
          />
        ) : (
          generic && (
            <generic.Icon className={`w-7 h-7 ${generic.colorClass}`} />
          )
        )}
      </div>
      {label(data.label, rename)}
      <NodeHandles sideY={24} />
    </div>
  );
});
