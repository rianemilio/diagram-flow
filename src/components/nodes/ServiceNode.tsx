import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import type { ServiceNodeData, ServiceNodeType } from "../../types/diagram";
import { useUpdateNodeData } from "../../hooks/useUpdateNodeData";
import { InlineLabel } from "./InlineLabel";
import { NodeHandles } from "./NodeHandles";
import { ServiceIcon } from "./ServiceIcon";
import { isKnownIcon } from "../../utils/iconRegistry";
import { useIsCodeMode } from "../../hooks/useIsCodeMode";

export const ServiceNode = memo(
  ({ id, data, isConnectable }: NodeProps<ServiceNodeType>) => {
    const update = useUpdateNodeData<ServiceNodeData>(id);
    const codeMode = useIsCodeMode();
    const label = (
      <InlineLabel
        value={data.label}
        onCommit={(next) => update({ label: next })}
        editable={!codeMode}
        className="text-xs text-fg-muted font-medium whitespace-nowrap"
        inputClassName="text-xs text-fg text-center"
      />
    );

    // Without a known icon the node is just its name in a box, like a bare
    // name in diagram code.
    if (!isKnownIcon(data.icon))
      return (
        <div className="relative px-4 py-2.5 rounded-md bg-card border border-line-strong node-surface shadow-lg group hover:border-blue-500 transition-all">
          {label}
          <NodeHandles connectable={isConnectable} />
        </div>
      );

    return (
      <div className="relative flex flex-col items-center justify-center gap-2 group">
        <div className="p-2 rounded-md bg-card border border-line-strong node-surface shadow-lg group-hover:border-blue-500 transition-all cursor-pointer flex items-center justify-center w-12 h-12">
          <ServiceIcon icon={data.icon} label={data.label} />
        </div>
        {label}
        <NodeHandles sideY={24} connectable={isConnectable} />
      </div>
    );
  },
);
