import { memo } from "react";
import { type NodeProps, NodeResizer } from "@xyflow/react";
import type { ZoneNodeData, ZoneNodeType } from "../../types/diagram";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { useUpdateNodeData } from "../../hooks/useUpdateNodeData";
import { InlineLabel } from "./InlineLabel";
import { NodeHandles } from "./NodeHandles";
import { PALETTE } from "../../utils/palette";
import { zoneColors } from "../../utils/zoneColors";
import { RoughBox } from "./RoughBox";
import { useIsRough } from "../../hooks/useIsRough";
import { useIsCodeMode } from "../../hooks/useIsCodeMode";

export const ZoneNode = memo(
  ({ id, data, selected, isConnectable }: NodeProps<ZoneNodeType>) => {
    const takeSnapshot = useDiagramStore((s) => s.takeSnapshot);
    const update = useUpdateNodeData<ZoneNodeData>(id);
    const codeMode = useIsCodeMode();
    const colorMode = useDiagramStore((s) => s.style.colorMode);
    const colors = zoneColors(data.color, colorMode);
    const rough = useIsRough();

    return (
      <>
        <NodeResizer
          isVisible={selected}
          minWidth={100}
          minHeight={100}
          onResizeStart={takeSnapshot}
          lineClassName="border-blue-500"
          handleClassName="h-3 w-3 bg-blue-500 border-2 border-white rounded"
        />

        <div className="group w-full h-full relative">
          {/* Outside the clipped box, so the sketchy strokes are not cut off. */}
          {rough && <RoughBox id={id} color={data.color} />}
          <div
            className="w-full h-full rounded-lg relative overflow-hidden"
            style={{
              border: `1.5px solid ${rough ? "transparent" : data.color}`,
              backgroundColor: colors.fill,
            }}
          >
            <div
              className="absolute top-0 left-0 px-3 py-1 rounded-br-lg text-xs font-semibold flex items-center gap-3"
              style={{
                backgroundColor: colors.tabBackground,
                color: colors.tabText,
                borderRight: `1px solid ${data.color}`,
                borderBottom: `1px solid ${data.color}`,
              }}
            >
              <InlineLabel
                value={data.label}
                onCommit={(label) => update({ label })}
                editable={!codeMode}
                inputClassName="text-inherit"
              />

              {selected && !codeMode && (
                <div className="flex gap-1 border-l border-line-strong pl-2">
                  {PALETTE.map((color) => (
                    <button
                      key={color}
                      className={`w-3 h-3 rounded-full border border-line-strong hover:scale-125 transition-transform ${data.color === color ? "ring-1 ring-fg" : ""}`}
                      style={{ backgroundColor: color }}
                      onClick={() => update({ color })}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
          <NodeHandles connectable={isConnectable} />
        </div>
      </>
    );
  },
);
