import { memo, useMemo, useState } from "react";
import type { Node, NodeProps } from "@xyflow/react";
import type { SeqMessageData } from "../../types/sequence";
import { useTheme } from "../../hooks/useTheme";
import { useIsRough } from "../../hooks/useIsRough";
import { DEFAULT_EDGE_COLORS } from "../../utils/edgeStyle";
import { roughPath, seedOf } from "../../utils/rough";
import { ARROW_Y as LINE_Y } from "../../dsl/sequence/layout";
import { setMessageLabel } from "../../dsl/sequence/edit";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { useIsCodeMode } from "../../hooks/useIsCodeMode";
import { InlineLabel } from "../nodes/InlineLabel";

const SELF_DROP = 22;
const HEAD = 7;

// Which ends get an arrowhead, in drawing order (left end, right end).
function heads({ arrow, reversed }: SeqMessageData): [boolean, boolean] {
  const toEnd = arrow === "forward" || arrow === "both";
  const fromEnd = arrow === "backward" || arrow === "both";
  return reversed ? [toEnd, fromEnd] : [fromEnd, toEnd];
}

const rename = (line: number, label: string) => {
  const { source, editSource } = useDiagramStore.getState();
  editSource(setMessageLabel(source, line, label));
};

const head = (x: number, y: number, dir: 1 | -1) =>
  `${x},${y} ${x - HEAD * dir},${y - HEAD / 2} ${x - HEAD * dir},${y + HEAD / 2}`;

function messagePath({ self, width }: SeqMessageData) {
  if (!self) return `M 0 ${LINE_Y} L ${width} ${LINE_Y}`;
  const bottom = LINE_Y + SELF_DROP;
  return `M 0 ${LINE_Y} L ${width} ${LINE_Y} L ${width} ${bottom} L 0 ${bottom}`;
}

export const SeqMessageNode = memo(
  ({ id, data, selected }: NodeProps<Node<SeqMessageData, "seqMessage">>) => {
    const theme = useTheme((s) => s.theme);
    const rough = useIsRough();
    const codeMode = useIsCodeMode();
    const [editing, setEditing] = useState(false);
    const color = selected
      ? "#3b82f6"
      : (data.color ?? DEFAULT_EDGE_COLORS[theme]);
    const smooth = messagePath(data);
    const d = useMemo(
      () => (rough ? roughPath(smooth, seedOf(id)) : smooth),
      [rough, smooth, id],
    );
    const [left, right] = data.self ? [true, false] : heads(data);
    const endY = data.self ? LINE_Y + SELF_DROP : LINE_Y;
    const height = endY + 6;

    return (
      <div
        className="relative"
        style={{ width: data.width, height }}
        onDoubleClick={codeMode ? undefined : () => setEditing(true)}
      >
        {(data.label || editing) && (
          <span
            className={`absolute top-1 text-[11px] text-fg-muted whitespace-nowrap ${data.self ? "left-full ml-2" : "left-1/2 -translate-x-1/2"}`}
            style={data.self ? { top: LINE_Y - 4 } : undefined}
          >
            {editing ? (
              <InlineLabel
                value={data.text ?? ""}
                onCommit={(label) => rename(data.line, label)}
                startEditing
                onClose={() => setEditing(false)}
                inputClassName="text-[11px] text-fg"
              />
            ) : (
              data.label
            )}
          </span>
        )}
        <svg
          width={data.width}
          height={height}
          className="absolute inset-0 overflow-visible"
          style={{ color }}
        >
          {/* A wide invisible stroke makes the thin line easy to click. */}
          <path d={smooth} fill="none" stroke="transparent" strokeWidth={12} />
          <path
            d={d}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeDasharray={data.dashed ? "6 4" : undefined}
          />
          {left && <polygon points={head(0, endY, -1)} fill="currentColor" />}
          {right && (
            <polygon points={head(data.width, endY, 1)} fill="currentColor" />
          )}
        </svg>
      </div>
    );
  },
);
