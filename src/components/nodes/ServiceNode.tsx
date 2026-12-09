import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import type { ServiceNodeData, ServiceNodeType } from "../../types/diagram";
import { useUpdateNodeData } from "../../hooks/useUpdateNodeData";
import { InlineLabel } from "./InlineLabel";
import { NodeHandles } from "./NodeHandles";
import { ServiceIcon } from "./ServiceIcon";
import { RoughBox } from "./RoughBox";
import { useIsRough } from "../../hooks/useIsRough";
import { isKnownIcon } from "../../utils/iconRegistry";
import { useIsCodeMode } from "../../hooks/useIsCodeMode";

// The w-12 h-12 icon box at the top of the node.
const ICON_BOX = { centerY: 24, halfWidth: 24 };

export const ServiceNode = memo(
  ({ id, data, isConnectable }: NodeProps<ServiceNodeType>) => {
    const update = useUpdateNodeData<ServiceNodeData>(id);
    const codeMode = useIsCodeMode();
    const rough = useIsRough();
    // A hand-drawn outline replaces the border when the style is rough.
    const surface = `rounded-md bg-card border node-surface shadow-lg transition-all ${rough ? "border-transparent" : "border-line-strong"}`;
    const outline = rough && <RoughBox id={id} color="var(--color-fg-muted)" />;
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
        <div
          className={`relative px-4 py-2.5 group hover:border-blue-500 ${surface}`}
        >
          {outline}
          {label}
          <NodeHandles connectable={isConnectable} />
        </div>
      );

    return (
      <div className="relative flex flex-col items-center justify-center gap-2 group">
        <div
          className={`relative p-2 group-hover:border-blue-500 cursor-pointer flex items-center justify-center w-12 h-12 ${surface}`}
        >
          {outline}
          <ServiceIcon icon={data.icon} label={data.label} />
        </div>
        {label}
        <NodeHandles icon={ICON_BOX} connectable={isConnectable} />
      </div>
    );
  },
);
