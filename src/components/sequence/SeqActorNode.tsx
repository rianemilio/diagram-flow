import { memo } from "react";
import type { Node, NodeProps } from "@xyflow/react";
import type { SeqActorData } from "../../types/sequence";
import { useIsRough } from "../../hooks/useIsRough";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { isKnownIcon } from "../../utils/iconRegistry";
import { zoneColors } from "../../utils/zoneColors";
import { ACTOR_HEIGHT } from "../../dsl/sequence/columns";
import { ServiceIcon } from "../nodes/ServiceIcon";
import { RoughBox } from "../nodes/RoughBox";
import { NodeHandles } from "../nodes/NodeHandles";

const SELECTED = "#3b82f6";

export const SeqActorNode = memo(
  ({
    id,
    data,
    selected,
    isConnectable,
  }: NodeProps<Node<SeqActorData, "seqActor">>) => {
    const rough = useIsRough();
    const style = useDiagramStore((s) => s.style);
    const border = selected
      ? SELECTED
      : (data.color ?? "var(--color-line-strong)");
    return (
      <div
        className="group relative flex items-center justify-center gap-2 px-3 rounded-md bg-card node-surface shadow-lg"
        style={{
          width: data.width,
          height: ACTOR_HEIGHT,
          border: `1.5px solid ${rough ? "transparent" : border}`,
          background: data.color
            ? zoneColors(data.color, style).fill
            : undefined,
        }}
      >
        {rough && <RoughBox id={id} color={border} />}
        {isKnownIcon(data.icon) && (
          <span className="w-6 h-6 shrink-0 flex items-center justify-center">
            <ServiceIcon icon={data.icon} label={data.label} />
          </span>
        )}
        <span className="text-xs font-medium text-fg whitespace-nowrap">
          {data.label}
        </span>
        {/* Dragging from one actor to another writes a message. */}
        <NodeHandles connectable={isConnectable} />
      </div>
    );
  },
);
