import { memo, useMemo } from "react";
import type { NodeProps } from "@xyflow/react";
import type { ShapeNodeData, ShapeNodeType } from "../../types/diagram";
import { useUpdateNodeData } from "../../hooks/useUpdateNodeData";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { useIsCodeMode } from "../../hooks/useIsCodeMode";
import { useIsRough } from "../../hooks/useIsRough";
import { shapePaths, shapeSize } from "../../utils/shapes";
import { roughPath, seedOf } from "../../utils/rough";
import { zoneColors } from "../../utils/zoneColors";
import { InlineLabel } from "./InlineLabel";
import { NodeHandles } from "./NodeHandles";

const SELECTED_COLOR = "#3b82f6";

export const ShapeNode = memo(
  ({ id, data, selected, isConnectable }: NodeProps<ShapeNodeType>) => {
    const update = useUpdateNodeData<ShapeNodeData>(id);
    const codeMode = useIsCodeMode();
    const rough = useIsRough();
    const style = useDiagramStore((s) => s.style);
    const { width, height } = shapeSize(data.shape, data.label);
    const [outline, ...details] = useMemo(
      () => shapePaths(data.shape, width, height),
      [data.shape, width, height],
    );
    const sketch = useMemo(
      () =>
        rough ? [outline, ...details].map((d) => roughPath(d, seedOf(id))) : [],
      [rough, outline, details, id],
    );

    // Text is only a label: its box shows up just while selected.
    const bare = data.shape === "text";
    const fill = bare
      ? "none"
      : data.color
        ? zoneColors(data.color, style).fill
        : "var(--color-card)";
    const stroke = selected
      ? SELECTED_COLOR
      : bare
        ? "none"
        : (data.color ?? "var(--color-line-strong)");
    // Inline styles, not attributes: image export copies computed styles,
    // and only these resolve the theme's CSS variables.
    const strokeStyle = { fill: "none", stroke, strokeWidth: 1.5 };

    return (
      <div
        className="relative group flex items-center justify-center"
        style={{ width, height }}
      >
        <svg className="node-shape absolute inset-0 w-full h-full overflow-visible pointer-events-none">
          <path
            d={outline}
            style={{ ...strokeStyle, fill, stroke: rough ? "none" : stroke }}
          />
          {(rough ? sketch : details).map((d, i) => (
            <path key={i} d={d} style={strokeStyle} />
          ))}
        </svg>
        <InlineLabel
          value={data.label}
          onCommit={(label) => update({ label })}
          editable={!codeMode}
          className={`relative text-xs text-fg font-medium whitespace-nowrap ${data.shape === "triangle" ? "mt-8" : ""}`}
          inputClassName="relative text-xs text-fg text-center"
        />
        <NodeHandles connectable={isConnectable} />
      </div>
    );
  },
);
