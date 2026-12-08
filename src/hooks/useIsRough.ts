import { useDiagramStore } from "./useDiagramStore";

// `typeface rough` draws outlines by hand, not just the text.
export const useIsRough = () =>
  useDiagramStore((s) => s.style.typeface === "rough");
