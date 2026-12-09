import { useEffect, type RefObject } from "react";

// Calls onOutside on any mousedown outside ref while active, so popups
// close when the user clicks elsewhere.
export function useClickOutside(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onOutside: () => void,
) {
  useEffect(() => {
    if (!active) return;
    const handle = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onOutside();
    };
    window.addEventListener("mousedown", handle);
    return () => window.removeEventListener("mousedown", handle);
  }, [ref, active, onOutside]);
}
