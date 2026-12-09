import { useEffect, useMemo } from "react";
import { useDiagramStore } from "./useDiagramStore";
import { parseSequence } from "../dsl/sequence/parser";
import { layoutSequence } from "../dsl/sequence/layout";
import type { SeqParseResult } from "../dsl/sequence/types";

const EMPTY: SeqParseResult = parseSequence("");

// A sequence diagram is always drawn from its code, in both modes.
export function useSequence() {
  const active = useDiagramStore((s) => s.diagramType === "sequence");
  const source = useDiagramStore((s) => s.source);
  const setStyle = useDiagramStore((s) => s.setStyle);
  const parsed = useMemo(
    () => (active ? parseSequence(source) : EMPTY),
    [active, source],
  );
  const nodes = useMemo(() => layoutSequence(parsed.diagram), [parsed]);

  const { style } = parsed.diagram;
  useEffect(() => {
    if (active) setStyle(style);
  }, [active, style, setStyle]);

  return { nodes, errors: parsed.errors, title: parsed.diagram.title };
}
