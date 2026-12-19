// Eraser's flowchart shapes, set in code with [shape: diamond].
export const SHAPES = {
  rectangle: "Retângulo",
  oval: "Oval",
  ellipse: "Elipse",
  diamond: "Losango",
  cylinder: "Cilindro",
  document: "Documento",
  hexagon: "Hexágono",
  parallelogram: "Paralelogramo",
  trapezoid: "Trapézio",
  triangle: "Triângulo",
  star: "Estrela",
  // Only the label: a free note, with no outline or fill.
  text: "Texto",
} as const;

export type Shape = keyof typeof SHAPES;

export const DEFAULT_SHAPE: Shape = "rectangle";

export const isShape = (value: string): value is Shape => value in SHAPES;

// Smallest box per shape, and how much of its width the label cannot use:
// slanted and pointed shapes keep their text away from the edges.
const BASE: Record<Shape, { width: number; height: number; inset: number }> = {
  rectangle: { width: 120, height: 48, inset: 32 },
  oval: { width: 120, height: 48, inset: 40 },
  ellipse: { width: 130, height: 64, inset: 56 },
  diamond: { width: 140, height: 80, inset: 90 },
  cylinder: { width: 110, height: 72, inset: 32 },
  document: { width: 120, height: 60, inset: 32 },
  hexagon: { width: 130, height: 56, inset: 56 },
  parallelogram: { width: 130, height: 48, inset: 56 },
  trapezoid: { width: 130, height: 52, inset: 64 },
  triangle: { width: 120, height: 90, inset: 100 },
  star: { width: 110, height: 104, inset: 80 },
  text: { width: 80, height: 32, inset: 16 },
};

// Rough width of a 12px label; React Flow measures the real node later.
const CHAR_WIDTH = 7;

export function shapeSize(shape: Shape, label: string) {
  const { width, height, inset } = BASE[shape];
  return {
    width: Math.max(width, label.length * CHAR_WIDTH + inset),
    height,
  };
}

function starPoints(w: number, h: number) {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 1 : 0.45;
    points.push(
      `${w / 2 + (r * w * Math.cos(angle)) / 2} ${h * 0.55 + r * h * 0.5 * Math.sin(angle)}`,
    );
  }
  return `M ${points.join(" L ")} Z`;
}

// SVG path data for a shape in a w x h box: the first path is the filled
// outline, any others are inner strokes such as a cylinder's rim.
export function shapePaths(shape: Shape, w: number, h: number): string[] {
  switch (shape) {
    case "rectangle":
    case "text":
      return [roundedRect(w, h, 6)];
    case "oval":
      return [roundedRect(w, h, h / 2)];
    case "ellipse":
      return [
        `M 0 ${h / 2} A ${w / 2} ${h / 2} 0 1 1 ${w} ${h / 2} A ${w / 2} ${h / 2} 0 1 1 0 ${h / 2} Z`,
      ];
    case "diamond":
      return [`M ${w / 2} 0 L ${w} ${h / 2} L ${w / 2} ${h} L 0 ${h / 2} Z`];
    case "cylinder": {
      const ry = Math.min(10, h * 0.15);
      const arc = `A ${w / 2} ${ry} 0 0 1`;
      return [
        `M 0 ${ry} ${arc} ${w} ${ry} L ${w} ${h - ry} ${arc} 0 ${h - ry} Z`,
        `M 0 ${ry} A ${w / 2} ${ry} 0 0 0 ${w} ${ry}`,
      ];
    }
    case "document": {
      const wave = h * 0.12;
      return [
        `M 0 0 L ${w} 0 L ${w} ${h - wave} C ${w * 0.75} ${h - wave * 3} ${w * 0.25} ${h + wave} 0 ${h - wave} Z`,
      ];
    }
    case "hexagon": {
      const k = h * 0.3;
      return [
        `M ${k} 0 L ${w - k} 0 L ${w} ${h / 2} L ${w - k} ${h} L ${k} ${h} L 0 ${h / 2} Z`,
      ];
    }
    case "parallelogram": {
      const s = h * 0.4;
      return [`M ${s} 0 L ${w} 0 L ${w - s} ${h} L 0 ${h} Z`];
    }
    case "trapezoid": {
      const s = h * 0.45;
      return [`M ${s} 0 L ${w - s} 0 L ${w} ${h} L 0 ${h} Z`];
    }
    case "triangle":
      return [`M ${w / 2} 0 L ${w} ${h} L 0 ${h} Z`];
    case "star":
      return [starPoints(w, h)];
  }
}

function roundedRect(w: number, h: number, r: number) {
  return `M ${r} 0 L ${w - r} 0 A ${r} ${r} 0 0 1 ${w} ${r} L ${w} ${h - r} A ${r} ${r} 0 0 1 ${w - r} ${h} L ${r} ${h} A ${r} ${r} 0 0 1 0 ${h - r} L 0 ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`;
}
