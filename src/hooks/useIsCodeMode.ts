import { useDiagramStore } from "./useDiagramStore";

export const useIsCodeMode = () => useDiagramStore((s) => s.mode === "code");
