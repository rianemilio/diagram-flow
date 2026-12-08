import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import type { ServiceNodeData, ServiceNodeType } from "../../types/diagram";
import { useUpdateNodeData } from "../../hooks/useUpdateNodeData";
import { InlineLabel } from "./InlineLabel";
import { NodeHandles } from "./NodeHandles";
import { iconRegistry } from "../../utils/iconRegistry";
import { genericIconById } from "../../utils/genericIcons";
import { useIsCodeMode } from "../../hooks/useIsCodeMode";

export const ServiceNode = memo(
  ({ id, data, isConnectable }: NodeProps<ServiceNodeType>) => {
    const update = useUpdateNodeData<ServiceNodeData>(id);
    const codeMode = useIsCodeMode();
    const iconData = iconRegistry[data.icon];
    const generic = genericIconById[data.icon];
    const label = (
      <InlineLabel
        value={data.label}
        onCommit={(next) => update({ label: next })}
        editable={!codeMode}
        className="text-xs text-gray-300 font-medium whitespace-nowrap"
        inputClassName="text-xs text-white text-center"
      />
    );

    // Without a known icon the node is just its name in a box, like a bare
    // name in diagram code.
    if (!iconData && !generic)
      return (
        <div className="relative px-4 py-2.5 rounded-md bg-[#252525] border border-gray-700 shadow-lg group hover:border-blue-500 transition-all">
          {label}
          <NodeHandles connectable={isConnectable} />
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
        {label}
        <NodeHandles sideY={24} connectable={isConnectable} />
      </div>
    );
  },
);
