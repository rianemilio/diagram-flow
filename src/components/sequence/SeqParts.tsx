import { memo } from "react";
import type { Node, NodeProps } from "@xyflow/react";
import type {
  SeqActivationData,
  SeqBlockData,
  SeqLifelineData,
} from "../../types/sequence";

export const SeqLifelineNode = memo(
  ({ data }: NodeProps<Node<SeqLifelineData, "seqLifeline">>) => (
    <svg
      width={2}
      height={data.height}
      className="overflow-visible"
      style={{ color: "var(--color-fg-subtle)" }}
    >
      <line
        x1={1}
        y1={0}
        x2={1}
        y2={data.height}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeDasharray="5 4"
      />
    </svg>
  ),
);

export const SeqActivationNode = memo(
  ({ data }: NodeProps<Node<SeqActivationData, "seqActivation">>) => (
    <div
      className="w-2.5 bg-card border border-line-strong rounded-sm"
      style={{ height: data.height }}
    />
  ),
);

// A loop / alt / opt / par / break frame: the keyword in a tab at the top
// left, then each section's label below its dashed divider.
export const SeqBlockNode = memo(
  ({ data }: NodeProps<Node<SeqBlockData, "seqBlock">>) => {
    const color = data.color ?? "var(--color-fg-subtle)";
    return (
      <div
        className="relative rounded-md"
        style={{
          width: data.width,
          height: data.height,
          border: `1.5px solid ${color}`,
          background: `color-mix(in srgb, ${color} 4%, transparent)`,
        }}
      >
        {data.sections.map((section, i) => (
          <div
            key={i}
            className="absolute left-0 right-0 flex items-center gap-2 text-[11px]"
            style={{
              top: section.top,
              borderTop: i > 0 ? `1.5px dashed ${color}` : undefined,
            }}
          >
            {i === 0 && (
              <span
                className="px-2 py-0.5 font-bold uppercase rounded-br-md text-white"
                style={{ background: color }}
              >
                {data.type}
              </span>
            )}
            {section.label && (
              <span className="px-1 rounded-sm bg-panel/90 text-fg-muted italic">
                [{section.label}]
              </span>
            )}
          </div>
        ))}
      </div>
    );
  },
);
