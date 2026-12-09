import { Handle, Position } from "@xyflow/react";

const SIDES = [Position.Top, Position.Right, Position.Bottom, Position.Left];

// Where the left/right handles sit when a label hangs below an icon: at
// the icon's center height and on its edges, not the wider label's.
export type IconBox = { centerY: number; halfWidth: number };

type Props = {
  // Defaults to the middle and edges of the whole node.
  icon?: IconBox;
  // From the node's props: false when the canvas disallows connecting.
  connectable: boolean;
};

const sideStyle = (side: Position, icon?: IconBox) => {
  if (!icon) return undefined;
  const edge = `calc(50% - ${icon.halfWidth}px)`;
  if (side === Position.Left) return { top: icon.centerY, left: edge };
  if (side === Position.Right) return { top: icon.centerY, right: edge };
  return undefined;
};

// One handle per side. The canvas uses ConnectionMode.Loose, so each one
// can start or end a connection and the arrow direction lives on the edge.
export const NodeHandles = ({ icon, connectable }: Props) => (
  <>
    {SIDES.map((side) => (
      <Handle
        key={side}
        id={side}
        type="source"
        position={side}
        isConnectable={connectable}
        style={sideStyle(side, icon)}
        className="!w-2.5 !h-2.5 !bg-blue-500 !border-2 !border-canvas opacity-0 group-hover:opacity-100 transition-opacity"
      />
    ))}
  </>
);
