import { useEffect } from "react";
import { useDiagramStore } from "./useDiagramStore";
import { freeName, useLibrary } from "./useLibrary";
import { docOf } from "../types/doc";
import { decodeShared, encodeShared, isShareHash } from "../utils/shareLink";

// Copies a link that carries the open diagram, positions included.
export async function copyShareLink() {
  const { entries, activeId } = useLibrary.getState();
  const name = entries.find((e) => e.id === activeId)?.name ?? "Diagrama";
  const hash = await encodeShared({
    name,
    doc: docOf(useDiagramStore.getState()),
  });
  const { origin, pathname } = window.location;
  await navigator.clipboard.writeText(`${origin}${pathname}${hash}`);
}

async function openShared(hash: string) {
  const shared = await decodeShared(hash);
  if (!shared) {
    window.alert("Este link de diagrama está incompleto ou é inválido.");
    return;
  }
  const { entries, create } = useLibrary.getState();
  // A copy of its own: the link never overwrites a saved diagram. Code
  // without a title gets the next default name.
  create(shared.name ? freeName(entries, shared.name) : undefined, shared.doc);
}

// Opens a shared link, on load or when one is pasted into this tab.
export function useOpenSharedLink() {
  useEffect(() => {
    const check = () => {
      const { hash, pathname, search } = window.location;
      if (!isShareHash(hash)) return;
      // Cleared first, so a reload does not open the diagram again.
      window.history.replaceState(null, "", pathname + search);
      void openShared(hash);
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);
}
