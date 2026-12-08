import { ViewportPortal, useNodes, useReactFlow } from "@xyflow/react";
import type { DslLegend } from "../../dsl/types";
import { LegendSwatch } from "./LegendSwatch";
import { ANNOTATION_ATTR, GAP, legendTransform } from "./placement";

type Props = { title?: string; legend?: DslLegend };

// The diagram's title and legend, drawn on the canvas around the nodes so
// they pan, zoom and export with the diagram.
export function DiagramAnnotations({ title, legend }: Props) {
  const nodes = useNodes();
  const { getNodesBounds } = useReactFlow();
  if (nodes.length === 0 || (!title && !legend?.items.length)) return null;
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
