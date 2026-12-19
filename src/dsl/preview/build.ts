import { colorToHex } from "../colors";
import { withTypeDefaults } from "../defaults";
import { nodeId, labelOf, shapeOf } from "../elkGraph";
import { parseEr } from "../er/parser";
import { guessType } from "../importCode";
import { layoutRects } from "../layout";
import { parse } from "../parser";
import { ACTOR_HEIGHT } from "../sequence/columns";
import { ARROW_Y, layoutSequence } from "../sequence/layout";
import { parseSequence } from "../sequence/parser";
import type { DslDiagram } from "../types";
import {
  boundsOf,
  centerOf,
  clipToBox,
  endsOf,
  markOf,
  type Preview,
  type PreviewBox,
  type PreviewLine,
  type PreviewText,
} from "./geometry";

const hex = (color?: string) => (color ? colorToHex(color) : undefined);

function line(
  from: { x: number; y: number },
  to: { x: number; y: number },
  dashed: boolean,
  ends: ReturnType<typeof endsOf>,
): PreviewLine {
  const marks = [markOf(ends[0], from, to), markOf(ends[1], to, from)];
  return {
    from,
    to,
    dashed,
    marks: marks.flatMap((m) => (m ? [m] : [])),
  };
}

async function graphPreview(
  diagram: DslDiagram,
  er: boolean,
): Promise<Preview> {
  const rects = await layoutRects(diagram);
  const boxes = diagram.nodes.flatMap((n): PreviewBox[] => {
    const rect = rects.get(nodeId(n.name));
    if (!rect) return [];
    const base = { ...rect, label: labelOf(n), color: hex(n.props.color) };
    if (n.isGroup) return [{ ...base, kind: "zone" }];
    if (n.columns) return [{ ...base, kind: "table", rows: n.columns.length }];
    const shape = shapeOf(n);
    return [
      shape ? { ...base, kind: "shape", shape } : { ...base, kind: "box" },
    ];
  });
  const lines = diagram.edges.flatMap((e): PreviewLine[] => {
    const a = rects.get(nodeId(e.from));
    const b = rects.get(nodeId(e.to));
    if (!a || !b || e.from === e.to) return [];
    return [
      line(
        clipToBox(a, centerOf(b)),
        clipToBox(b, centerOf(a)),
        e.dashed,
        endsOf(e.arrow, er),
      ),
    ];
  });
  return { viewBox: boundsOf(boxes, lines, []), boxes, lines, texts: [] };
}

function sequencePreview(code: string): Preview {
  const boxes: PreviewBox[] = [];
  const lines: PreviewLine[] = [];
  const texts: PreviewText[] = [];
  for (const node of layoutSequence(parseSequence(code).diagram)) {
    const { x, y } = node.position;
    if (node.type === "seqActor")
      boxes.push({
        kind: "actor",
        x,
        y,
        width: node.data.width,
        height: ACTOR_HEIGHT,
        label: node.data.label,
        color: node.data.color,
      });
    else if (node.type === "seqBlock")
      boxes.push({
        kind: "block",
        x,
        y,
        width: node.data.width,
        height: node.data.height,
        label: node.data.type,
        color: node.data.color,
      });
    else if (node.type === "seqLifeline")
      lines.push(
        line(
          { x: x + 1, y },
          { x: x + 1, y: y + node.data.height },
          true,
          endsOf("none", false),
        ),
      );
    else if (node.type === "seqMessage") {
      const { width, reversed, arrow, dashed, label } = node.data;
      const at = y + ARROW_Y;
      const [left, right] = [x, x + width];
      lines.push(
        line(
          { x: reversed ? right : left, y: at },
          { x: reversed ? left : right, y: at },
          dashed,
          endsOf(arrow, false),
        ),
      );
      if (label) texts.push({ x: x + width / 2, y: at - 6, text: label });
    }
  }
  return { viewBox: boundsOf(boxes, lines, texts), boxes, lines, texts };
}

// A template's code drawn small, from the same layout the canvas uses.
export async function buildPreview(code: string): Promise<Preview> {
  const type = guessType(code);
  if (type === "sequence") return sequencePreview(code);
  if (type === "er") return graphPreview(parseEr(code).diagram, true);
  return graphPreview(withTypeDefaults(parse(code).diagram, type), false);
}

const cache = new Map<string, Promise<Preview>>();

// The same code is drawn once: reopening the picker costs nothing.
export const previewOf = (code: string) => {
  let preview = cache.get(code);
  if (!preview) cache.set(code, (preview = buildPreview(code)));
  return preview;
};
