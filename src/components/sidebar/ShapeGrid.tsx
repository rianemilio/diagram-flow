import { useDiagramStore } from "../../hooks/useDiagramStore";
import { useIsCodeMode } from "../../hooks/useIsCodeMode";
import { appendNode } from "../../dsl/insert";
import { SHAPES, shapePaths, type Shape } from "../../utils/shapes";
import { startDrag } from "./drag";

const PREVIEW = { width: 36, height: 24 };

const addToCode = (shape: Shape, label: string) => {
  const { source, setSource } = useDiagramStore.getState();
  setSource(appendNode(source, label, `shape: ${shape}`));
};

function ShapePreview({ shape }: { shape: Shape }) {
  const { width, height } = PREVIEW;
  return (
    <svg
      width={width + 2}
      height={height + 2}
      viewBox={`-1 -1 ${width + 2} ${height + 2}`}
      className="text-fg-muted group-hover:text-blue-500 transition-colors"
    >
      {shapePaths(shape, width, height).map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}

function TextPreview() {
  return <span className="text-sm font-serif text-fg-muted">Aa</span>;
}

// Shapes dragged onto the canvas, or written into the code: all of them
// for flowchart steps, or just the ones given.
export function ShapeGrid({ only }: { only?: Shape[] }) {
  const codeMode = useIsCodeMode();
  const shapes = (Object.entries(SHAPES) as [Shape, string][]).filter(
    ([shape]) => !only || only.includes(shape),
  );
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {shapes.map(([shape, label]) => (
        <div
          key={shape}
          draggable={!codeMode}
          onClick={codeMode ? () => addToCode(shape, label) : undefined}
          onDragStart={(e) => startDrag(e, { nodeType: "shape", label, shape })}
          title={codeMode ? `Adicionar ao código: [shape: ${shape}]` : label}
          className={`group flex items-center justify-center h-11 rounded-md bg-card border border-line hover:border-blue-500 hover:bg-card-hover transition-all ${codeMode ? "cursor-pointer" : "cursor-grab"}`}
        >
          {shape === "text" ? <TextPreview /> : <ShapePreview shape={shape} />}
        </div>
      ))}
    </div>
  );
}
