import { memo, useMemo, useState } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  Position,
  type EdgeProps,
} from "@xyflow/react";
import { alignTarget } from "../../utils/geometry";
import type { AppEdge, EdgePath } from "../../types/diagram";
import { DEFAULT_EDGE_COLORS, EDGE_LABEL_Z_INDEX } from "../../utils/edgeStyle";
import { useTheme } from "../../hooks/useTheme";
import { useUpdateEdgeData } from "../../hooks/useUpdateEdgeData";
import { InlineLabel } from "../nodes/InlineLabel";
import { useIsCodeMode } from "../../hooks/useIsCodeMode";
import { useIsRough } from "../../hooks/useIsRough";
import { roughPath, seedOf } from "../../utils/rough";
import { EDGE_LABEL_ATTR } from "../../utils/exportSelection";
import { bendAxis, bendCenter, elbowOffset } from "../../utils/bend";
import { BendHandle } from "./BendHandle";
import { Cardinality } from "./Cardinality";
import { editRelation } from "../../hooks/useErEditing";
import { useDiagramStore } from "../../hooks/useDiagramStore";

type PathParams = Parameters<typeof getSmoothStepPath>[0];

const PATHS: Record<EdgePath, (p: PathParams) => [string, number, number]> = {
  elbow: (p) => {
    const [path, x, y] = getSmoothStepPath({ ...p, borderRadius: 8 });
    return [path, x, y];
  },
  straight: (p) => {
    const [path, x, y] = getStraightPath(p);
    return [path, x, y];
  },
  arc: (p) => {
    const [path, x, y] = getBezierPath(p);
    return [path, x, y];
  },
};

const isSideways = (side: Position) =>
  side === Position.Left || side === Position.Right;

// Only an edge leaving and entering on the same axis can run straight.
function alignedTarget(p: PathParams) {
  const sideways = isSideways(p.sourcePosition ?? Position.Bottom);
  if (sideways !== isSideways(p.targetPosition ?? Position.Top)) return {};
  const { x, y } = alignTarget(
    { x: p.sourceX, y: p.sourceY },
    { x: p.targetX, y: p.targetY },
    sideways,
  );
  return { targetX: x, targetY: y };
}

// Where an elbow turns, for edges with a middle segment to drag.
function elbowBend(p: PathParams, bend = 0.5) {
  const source = { x: p.sourceX, y: p.sourceY };
  const target = { x: p.targetX, y: p.targetY };
  const axis = bendAxis(
    source,
    p.sourcePosition ?? Position.Bottom,
    target,
    p.targetPosition ?? Position.Top,
  );
  if (!axis) return null;
  const center = bendCenter(axis, source, target, bend);
  const offset = elbowOffset(axis, source, target);
  const middle = (a: number, b: number) => (a + b) / 2;
  const base = { axis, source, target, offset };
  return axis === "y"
    ? {
        ...base,
        center: { centerY: center },
        at: { x: middle(source.x, target.x), y: center },
      }
    : {
        ...base,
        center: { centerX: center },
        at: { x: center, y: middle(source.y, target.y) },
      };
}

export const DiagramEdge = memo((props: EdgeProps<AppEdge>) => {
  const { id, data, selected } = props;
  // ER relationships end in "one" or "many" marks instead of arrowheads.
  const er = useDiagramStore((s) => s.diagramType === "er");
  const markerStart = er ? undefined : props.markerStart;
  const markerEnd = er ? undefined : props.markerEnd;
  const codeMode = useIsCodeMode();
  const update = useUpdateEdgeData(id);
  const [addingLabel, setAddingLabel] = useState(false);

  const rough = useIsRough();
  const kind = data?.path ?? "elbow";
  const params = { ...props, ...alignedTarget(props) };
  const bend = kind === "elbow" ? elbowBend(params, data?.bend) : null;
  const [smooth, labelX, labelY] = PATHS[kind]({
    ...params,
    ...bend?.center,
    offset: data?.offset ?? bend?.offset,
  });
  const path = useMemo(
    () => (rough ? roughPath(smooth, seedOf(id)) : smooth),
    [rough, smooth, id],
  );
  const theme = useTheme((s) => s.theme);
  const color = data?.color ?? DEFAULT_EDGE_COLORS[theme];
  const label = data?.label ?? "";
  const showLabel = label !== "" || addingLabel;

  return (
    <>
      <g onDoubleClick={codeMode ? undefined : () => setAddingLabel(true)}>
        <BaseEdge
          path={path}
          markerStart={markerStart}
          markerEnd={markerEnd}
          interactionWidth={16}
          style={{
            stroke: color,
            strokeWidth: 1.5,
            strokeDasharray: data?.dashed ? "6 4" : undefined,
            // A glow rather than a recolor, so the arrowheads keep matching.
            filter: selected ? "drop-shadow(0 0 3px #3b82f6)" : undefined,
          }}
        />
      </g>
      {er && (
        <>
          <Cardinality
            x={props.sourceX}
            y={props.sourceY}
            side={props.sourcePosition}
            many={data?.arrow === "forward" || data?.arrow === "both"}
            color={color}
          />
          <Cardinality
            x={props.targetX}
            y={props.targetY}
            side={props.targetPosition}
            many={data?.arrow === "backward" || data?.arrow === "both"}
            color={color}
          />
        </>
      )}
      {selected && bend && (
        <BendHandle
          edgeId={id}
          axis={bend.axis}
          source={bend.source}
          target={bend.target}
          at={bend.at}
        />
      )}
      {showLabel && (
        <EdgeLabelRenderer>
          <div
            {...{ [EDGE_LABEL_ATTR]: id }}
            className="nodrag nopan absolute pointer-events-auto px-1.5 py-0.5 rounded bg-panel border border-line-strong text-[11px] text-fg"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              // The edges' raised z-index would otherwise paint the line
              // over the label's background.
              zIndex: EDGE_LABEL_Z_INDEX,
            }}
          >
            <InlineLabel
              // Remount so a double-click on the line also edits an existing label.
              key={String(addingLabel)}
              value={label}
              onCommit={(next) =>
                er
                  ? editRelation(id, { label: next || null })
                  : update({ label: next })
              }
              startEditing={addingLabel}
              editable={!codeMode}
              onClose={() => setAddingLabel(false)}
              inputClassName="text-[11px] text-fg text-center"
            />
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
});
