import { Position } from "@xyflow/react";

type Props = {
  x: number;
  y: number;
  side: Position;
  many: boolean;
  color: string;
};

// Where the line leaves the table: straight out of its side.
const OUT = {
  [Position.Left]: { x: -1, y: 0 },
  [Position.Right]: { x: 1, y: 0 },
  [Position.Top]: { x: 0, y: -1 },
  [Position.Bottom]: { x: 0, y: 1 },
};

const SPREAD = 6;
const REACH = 12;

// The end of an ER relationship: a crow's foot for "many", a bar for
// "one". Drawn as plain strokes in the line's color, so it also survives
// image export, which loses the markers React Flow draws from CSS.
export function Cardinality({ x, y, side, many, color }: Props) {
  const out = OUT[side];
  // Perpendicular to the line.
  const across = { x: out.y, y: -out.x };
  const at = (along: number, spread: number) =>
    `${x + out.x * along + across.x * spread} ${y + out.y * along + across.y * spread}`;
  const d = many
    ? `M ${at(REACH, 0)} L ${at(0, SPREAD)} M ${at(REACH, 0)} L ${at(0, 0)} M ${at(REACH, 0)} L ${at(0, -SPREAD)}`
    : `M ${at(8, SPREAD)} L ${at(8, -SPREAD)}`;
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  );
}
