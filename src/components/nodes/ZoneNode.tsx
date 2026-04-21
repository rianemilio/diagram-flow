import { memo, useState, useEffect, useRef } from "react";
import { Handle, Position, type NodeProps, NodeResizer } from "@xyflow/react";
import type { ZoneNodeType } from "../../types/diagram";
import { useReactFlow } from "@xyflow/react";

export const ZoneNode = memo(
  ({ id, data, selected }: NodeProps<ZoneNodeType>) => {
    const { updateNodeData } = useReactFlow();
    const [isEditing, setIsEditing] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      if (isEditing && inputRef.current) inputRef.current.focus();
    }, [isEditing]);

    const handleDoubleClick = () => setIsEditing(true);

    const handleBlur = () => {
      setIsEditing(false);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      updateNodeData(id, { ...data, label: e.target.value });
    };

    return (
      <>
        <NodeResizer
          isVisible={selected}
          minWidth={100}
          minHeight={100}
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
            className="absolute top-0 left-0 px-3 py-1 rounded-br-lg text-xs font-semibold tracking-wider flex items-center gap-2 cursor-pointer"
            style={{
              backgroundColor: "#1E1E1E",
              color: "#E4E4E7",
              borderRight: `1px solid ${data.color}`,
              borderBottom: `1px solid ${data.color}`,
            }}
            onDoubleClick={handleDoubleClick}
          >
            <div
              className="w-2 h-1 rounded-sm"
              style={{ backgroundColor: data.color }}
            />

            {isEditing ? (
              <input
                ref={inputRef}
                value={data.label}
                onChange={handleChange}
                onBlur={handleBlur}
                className="bg-transparent border-none outline-none text-white w-full"
                onKeyDown={(e) => e.key === "Enter" && handleBlur()}
              />
            ) : (
              <span>{data.label}</span>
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
