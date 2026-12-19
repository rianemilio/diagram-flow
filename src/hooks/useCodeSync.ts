import { useEffect, useMemo, useRef, useState } from "react";
import { useDiagramStore } from "./useDiagramStore";
import { parse } from "../dsl/parser";
import { parseEr } from "../dsl/er/parser";
import { layoutDiagram } from "../dsl/layout";
import { withTypeDefaults } from "../dsl/defaults";
import {
  keepPlacement,
  keepUserPlacement,
  memoOf,
  structureKey,
} from "../dsl/structure";

// Wait for a pause in typing before laying the diagram out again.
const DEBOUNCE_MS = 300;

// In code mode, keeps the canvas in step with the diagram code.
export function useCodeSync() {
  // Sequence diagrams have their own pipeline (useSequence); ER diagrams
  // are laid out from their code in freeform too.
  const mode = useDiagramStore((s) =>
    s.diagramType === "sequence"
      ? "freeform"
      : s.diagramType === "er"
        ? "code"
        : s.mode,
  );
  const source = useDiagramStore((s) => s.source);
  const diagramType = useDiagramStore((s) => s.diagramType);
  const replaceFromCode = useDiagramStore((s) => s.replaceFromCode);
  const setStyle = useDiagramStore((s) => s.setStyle);
  const parsed = useMemo(
    () => (diagramType === "er" ? parseEr(source) : parse(source)),
    [source, diagramType],
  );
  const [resets, setResets] = useState(0);
  const lastResets = useRef(resets);
  const latestRun = useRef(0);

  // Style needs no layout, so it applies at once.
  const { style } = parsed.diagram;
  useEffect(() => {
    if (mode === "code") setStyle(style);
  }, [mode, style, setStyle]);

  useEffect(() => {
    if (mode !== "code") return;
    const run = ++latestRun.current;
    const timer = setTimeout(async () => {
      const diagram = withTypeDefaults(parsed.diagram, diagramType);
      const next = await layoutDiagram(diagram).catch((error) => {
        // Keep the last good canvas; the code itself is still valid.
        console.error("Diagram layout failed", error);
        return null;
      });
      if (!next) return;
      // A newer edit started while ELK was busy: its result wins.
      if (run !== latestRun.current) return;

      const { nodes, edges, layoutMemo } = useDiagramStore.getState();
      const current = { nodes, edges };
      const forced = lastResets.current !== resets;
      lastResets.current = resets;
      const same = !forced && structureKey(current) === structureKey(next);
      const placed = same
        ? keepPlacement(current, next)
        : forced
          ? next
          : keepUserPlacement(current, layoutMemo, next);
      replaceFromCode(placed, !same, memoOf(next));
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [mode, parsed, diagramType, resets, replaceFromCode]);

  return {
    errors: parsed.errors,
    title: parsed.diagram.title,
    legend: parsed.diagram.legend,
    resetLayout: () => setResets((n) => n + 1),
  };
}
