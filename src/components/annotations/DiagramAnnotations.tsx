import { useEffect } from "react";
import {
  ViewportPortal,
  getViewportForBounds,
  useNodes,
  useReactFlow,
  useStore,
} from "@xyflow/react";
import { useDiagramBounds } from "../../hooks/useDiagramBounds";
import type { DslLegend } from "../../dsl/types";
import { LegendSwatch } from "./LegendSwatch";
import { ANNOTATION_ATTR, GAP, legendTransform } from "./placement";

type Props = { title?: string; legend?: DslLegend };

// The diagram's title and legend, drawn on the canvas around the nodes so
// they pan, zoom and export with the diagram.
// The canvas fits its nodes when it opens, which leaves the title and
// legend cut off: once they are drawn, fit them in as well.
function useFitWhenShown(shown: boolean) {
  const { setViewport } = useReactFlow();
  const getBounds = useDiagramBounds();
  const width = useStore((s) => s.width);
  const height = useStore((s) => s.height);
  // React Flow's own initial fit waits for the nodes to be measured; going
  // first would be overridden by it.
  const ready = useStore((s) => !s.fitViewQueued) && shown;

  useEffect(() => {
    if (!ready) return;
    const frame = requestAnimationFrame(() => {
      const bounds = getBounds();
      if (bounds)
        setViewport(getViewportForBounds(bounds, width, height, 0.1, 1, 0.2));
    });
    return () => cancelAnimationFrame(frame);
    // Only when they appear: refitting on every resize or edit would fight
    // the user's own panning.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
}

export function DiagramAnnotations({ title, legend }: Props) {
  const nodes = useNodes();
  const { getNodesBounds } = useReactFlow();
  const shown = nodes.length > 0 && Boolean(title || legend?.items.length);
  useFitWhenShown(shown);
  if (!shown) return null;
  const bounds = getNodesBounds(nodes);
  const annotation = { [ANNOTATION_ATTR]: "" };

  return (
    <ViewportPortal>
      {title && (
        <h1
          {...annotation}
          className="absolute pointer-events-none whitespace-nowrap text-2xl font-semibold text-gray-100"
          style={{
            transform: `translate(${bounds.x}px, ${bounds.y - GAP}px) translateY(-100%)`,
          }}
        >
          {title}
        </h1>
      )}
      {legend && legend.items.length > 0 && (
        <ul
          {...annotation}
          className="absolute pointer-events-none flex flex-col gap-2 p-3 rounded-md border border-gray-700 bg-[#1a1a1a] text-xs text-gray-300"
          style={{
            transform: legendTransform(legend.position, bounds, Boolean(title)),
          }}
        >
          {legend.items.map((item, i) => (
            <li key={i} className="flex items-center gap-2 whitespace-nowrap">
              <span className="w-8 flex justify-center">
                <LegendSwatch item={item} />
              </span>
              {item.label}
            </li>
          ))}
        </ul>
      )}
    </ViewportPortal>
  );
}
