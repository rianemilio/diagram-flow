import { useMemo, useRef } from "react";
import { useDiagramStore } from "./useDiagramStore";
import type { AppEdge, AppNode } from "../types/diagram";
import {
  cloneFragment,
  extractSelection,
  type Fragment,
} from "../utils/clipboard";

type DiagramFragment = Fragment<AppNode, AppEdge>;

const newId = () => crypto.randomUUID();

// In-app copy/paste of nodes; the system clipboard is left alone.
export function useClipboard() {
  const clipboard = useRef<DiagramFragment | null>(null);

  return useMemo(() => {
    const store = () => useDiagramStore.getState();

    // Pasted nodes become the selection, so they can be moved right away.
    const insert = (fragment: DiagramFragment) => {
      const { nodes, edges, takeSnapshot, setDiagram } = store();
      const clone = cloneFragment(
        fragment,
        new Set(nodes.map((n) => n.id)),
        newId,
      );
      takeSnapshot();
      setDiagram(
        [
          ...nodes.map((n) => ({ ...n, selected: false })),
          ...clone.nodes.map((n) => ({ ...n, selected: true })),
        ],
        [...edges.map((e) => ({ ...e, selected: false })), ...clone.edges],
      );
      return clone;
    };

    const selection = () => {
      const fragment = extractSelection(store().nodes, store().edges);
      return fragment.nodes.length > 0 ? fragment : null;
    };

    return {
      copy: () => {
        clipboard.current = selection() ?? clipboard.current;
      },
      // Each paste offsets from the previous one instead of stacking.
      paste: () => {
        if (clipboard.current) clipboard.current = insert(clipboard.current);
      },
      duplicate: () => {
        const fragment = selection();
        if (fragment) insert(fragment);
      },
      selectAll: () => {
        const { nodes, edges, setDiagram } = store();
        setDiagram(
          nodes.map((n) => ({ ...n, selected: true })),
          edges.map((e) => ({ ...e, selected: true })),
        );
      },
    };
  }, []);
}
