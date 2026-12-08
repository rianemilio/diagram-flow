import { memo, useState, useEffect, useRef } from "react";
import {
  Handle,
  Position,
  type NodeProps,
  NodeResizer,
  useReactFlow,
} from "@xyflow/react";
import type { ZoneNodeType } from "../../types/diagram";
import { useDiagramStore } from "../../hooks/useDiagramStore";

const ZONE_COLORS = ["#D69E2E", "#38A169", "#3182CE", "#E53E3E", "#805AD5"];

export const ZoneNode = memo(
  ({ id, data, selected }: NodeProps<ZoneNodeType>) => {
    const { updateNodeData } = useReactFlow();
    const takeSnapshot = useDiagramStore((s) => s.takeSnapshot);
    const [isEditing, setIsEditing] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      if (isEditing && inputRef.current) inputRef.current.focus();
    }, [isEditing]);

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

        <div
          className="w-full h-full rounded-lg relative overflow-hidden"
          style={{
            border: `1.5px solid ${data.color}`,
            backgroundColor: `${data.color}15`,
          }}
        >
          <div
            className="absolute top-0 left-0 px-3 py-1 rounded-br-lg text-xs font-semibold flex items-center gap-3"
            style={{
              backgroundColor: "#1E1E1E",
              color: "#E4E4E7",
              borderRight: `1px solid ${data.color}`,
              borderBottom: `1px solid ${data.color}`,
            }}
          >
            <div
              onDoubleClick={() => {
                takeSnapshot();
                setIsEditing(true);
              }}
              className="cursor-pointer"
            >
              {isEditing ? (
                <input
                  ref={inputRef}
                  value={data.label}
                  onChange={(e) =>
                    updateNodeData(id, { ...data, label: e.target.value })
                  }
                  onBlur={() => setIsEditing(false)}
                  className="bg-transparent border-none outline-none text-white w-24"
                  onKeyDown={(e) => e.key === "Enter" && setIsEditing(false)}
                />
              ) : (
                <span>{data.label}</span>
              )}
            </div>

            {selected && (
              <div className="flex gap-1 border-l border-gray-700 pl-2">
                {ZONE_COLORS.map((color) => (
                  <button
                    key={color}
                    className={`w-3 h-3 rounded-full border border-gray-600 hover:scale-125 transition-transform ${data.color === color ? "ring-1 ring-white" : ""}`}
                    style={{ backgroundColor: color }}
                    onClick={() => {
                      takeSnapshot();
                      updateNodeData(id, { ...data, color });
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          <Handle
            type="target"
            position={Position.Left}
            className="opacity-0"
          />
          <Handle
            type="source"
            position={Position.Right}
            className="opacity-0"
          />
        </div>
      </>
    );
  },
);
