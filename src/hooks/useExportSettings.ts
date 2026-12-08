import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ExportSettings } from "../utils/exportOptions";

type State = ExportSettings & {
  update: (next: Partial<ExportSettings>) => void;
};

// An app preference, like the theme: it outlives any one diagram.
export const useExportSettings = create<State>()(
  persist(
    (set) => ({
      transparent: false,
      scale: 2,
      update: (next) => set(next),
    }),
    {
      name: "diagram-flow:export",
      partialize: ({ transparent, scale }) => ({ transparent, scale }),
    },
  ),
);
