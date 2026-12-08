import { Handle, Position } from "@xyflow/react";

const SIDES = [Position.Top, Position.Right, Position.Bottom, Position.Left];

type Props = {
  // Vertical position of the left/right handles, e.g. the icon's center
  // when a label hangs below it. Defaults to the middle of the node.
  sideY?: number;
  // From the node's props: false when the canvas disallows connecting.
  connectable: boolean;
};

// One handle per side. The canvas uses ConnectionMode.Loose, so each one
// can start or end a connection and the arrow direction lives on the edge.
export const NodeHandles = ({ sideY, connectable }: Props) => (
  <>
    {SIDES.map((side) => (
      <Handle
        key={side}
        id={side}
        type="source"
        position={side}
        isConnectable={connectable}
        style={
          sideY !== undefined &&
          (side === Position.Left || side === Position.Right)
            ? { top: sideY }
            : undefined
        }
        className="!w-2.5 !h-2.5 !bg-blue-500 !border-2 !border-[#121212] opacity-0 group-hover:opacity-100 transition-opacity"
      />
    ))}
  </>
);
