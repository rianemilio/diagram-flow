import type { ReactNode } from "react";
import { shapePaths } from "../../utils/shapes";
import { HEADER_HEIGHT, ROW_HEIGHT } from "../../dsl/er/size";
import type {
  Preview,
  PreviewBox,
  PreviewLine,
} from "../../dsl/preview/geometry";

const LINE = "var(--color-line-strong)";
const FILL = "var(--color-card)";
const TEXT = "var(--color-fg-muted)";
const FONT = 16;
const CHAR = FONT * 0.6;

// Strokes keep their width when the drawing shrinks to a card.
const stroke = (color = LINE, dashed = false) => ({
  stroke: color,
  strokeWidth: 1.25,
  strokeDasharray: dashed ? "4 3" : undefined,
  vectorEffect: "non-scaling-stroke" as const,
});

const tint = (color: string, percent: number) =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`;

// A label cut to what fits in the width.
const fit = (label: string, width: number) => {
  const room = Math.max(3, Math.floor(width / CHAR));
  return label.length > room ? `${label.slice(0, room - 1)}…` : label;
};

function Label({
  x,
  y,
  children,
  anchor = "middle",
}: {
  x: number;
  y: number;
  children: string;
  anchor?: "start" | "middle";
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={FONT}
      fill={TEXT}
      textAnchor={anchor}
      dominantBaseline="central"
    >
      {children}
    </text>
  );
}

function Box({ box }: { box: PreviewBox }) {
  const { x, y, width, height, label, color, kind } = box;
  const middle = { x: x + width / 2, y: y + height / 2 };
  const outline = stroke(color);

  if (kind === "zone" || kind === "block")
    return (
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={8}
          fill={color && kind === "zone" ? tint(color, 10) : "none"}
          {...stroke(color, kind === "block")}
        />
        <Label x={x + 10} y={y + 14} anchor="start">
          {fit(label, width - 20)}
        </Label>
      </g>
    );

  if (kind === "table") {
    const header = tint(color ?? "#888888", color ? 22 : 14);
    const rows = Math.max(1, box.rows ?? 0);
    return (
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={6}
          fill={FILL}
          {...outline}
        />
        <rect
          x={x + 1}
          y={y + 1}
          width={width - 2}
          height={HEADER_HEIGHT - 1}
          rx={5}
          fill={header}
        />
        {Array.from({ length: rows }, (_, i) => (
          <line
            key={i}
            x1={x}
            x2={x + width}
            y1={y + HEADER_HEIGHT + i * ROW_HEIGHT}
            y2={y + HEADER_HEIGHT + i * ROW_HEIGHT}
            {...stroke("var(--color-line)")}
          />
        ))}
        <Label x={middle.x} y={y + HEADER_HEIGHT / 2}>
          {fit(label, width - 12)}
        </Label>
      </g>
    );
  }

  if (kind === "shape" && box.shape) {
    const [path, ...details] = shapePaths(box.shape, width, height);
    const bare = box.shape === "text";
    return (
      <g transform={`translate(${x} ${y})`}>
        <path
          d={path}
          fill={bare ? "none" : color ? tint(color, 18) : FILL}
          {...(bare ? {} : outline)}
        />
        {!bare &&
          details.map((d, i) => (
            <path key={i} d={d} fill="none" {...outline} />
          ))}
        <Label x={width / 2} y={height / 2}>
          {fit(label, width - 24)}
        </Label>
      </g>
    );
  }

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={6}
        fill={color ? tint(color, 18) : FILL}
        {...outline}
      />
      <Label x={middle.x} y={middle.y}>
        {fit(label, width - 12)}
      </Label>
    </g>
  );
}

function Line({ line }: { line: PreviewLine }) {
  return (
    <g>
      <line
        x1={line.from.x}
        y1={line.from.y}
        x2={line.to.x}
        y2={line.to.y}
        {...stroke("var(--color-fg-subtle)", line.dashed)}
      />
      {line.marks.map((mark, i) => (
        <path
          key={i}
          d={mark.d}
          fill={mark.filled ? "var(--color-fg-subtle)" : "none"}
          {...stroke("var(--color-fg-subtle)")}
        />
      ))}
    </g>
  );
}

// Zones and blocks sit under what they hold.
const behind = (box: PreviewBox) => box.kind === "zone" || box.kind === "block";

// A template drawn small, in the colors of the open theme.
export function TemplatePreview({ preview }: { preview: Preview }): ReactNode {
  const { x, y, width, height } = preview.viewBox;
  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      className="w-full h-full"
      aria-hidden="true"
    >
      {preview.boxes.filter(behind).map((box, i) => (
        <Box key={`b${i}`} box={box} />
      ))}
      {preview.lines.map((line, i) => (
        <Line key={`l${i}`} line={line} />
      ))}
      {preview.boxes
        .filter((box) => !behind(box))
        .map((box, i) => (
          <Box key={`o${i}`} box={box} />
        ))}
      {preview.texts.map((t, i) => (
        <Label key={`t${i}`} x={t.x} y={t.y}>
          {t.text}
        </Label>
      ))}
    </svg>
  );
}
