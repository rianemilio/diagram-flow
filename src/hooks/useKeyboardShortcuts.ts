import { useEffect } from "react";

type KeyEventLike = Pick<
  KeyboardEvent,
  "key" | "ctrlKey" | "metaKey" | "shiftKey"
>;

// "mod" is Ctrl on Windows/Linux and Cmd on macOS: Ctrl+Shift+Z -> "mod+shift+z".
export const comboFromEvent = (e: KeyEventLike) =>
  (e.ctrlKey || e.metaKey ? "mod+" : "") +
  (e.shiftKey ? "shift+" : "") +
  e.key.toLowerCase();

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

export function useKeyboardShortcuts(bindings: Record<string, () => void>) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      const action = bindings[comboFromEvent(e)];
      if (!action) return;
      e.preventDefault();
      action();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bindings]);
}
