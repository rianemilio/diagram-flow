import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "light" | "dark";

type ThemeState = { theme: Theme; toggleTheme: () => void };

// An app preference, kept apart from the diagram so it survives "New".
export const useTheme = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: "light",
      toggleTheme: () =>
        set({ theme: get().theme === "light" ? "dark" : "light" }),
    }),
    { name: "diagram-flow:theme" },
  ),
);

// The tokens in index.css switch on a .dark class at the root.
const applyTheme = (theme: Theme) =>
  document.documentElement.classList.toggle("dark", theme === "dark");
applyTheme(useTheme.getState().theme);
useTheme.subscribe(({ theme }) => applyTheme(theme));
