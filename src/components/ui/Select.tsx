import { useCallback, useRef, useState } from "react";
import { FaCheck, FaChevronDown } from "react-icons/fa";
import { useClickOutside } from "../../hooks/useClickOutside";

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  title?: string;
  className?: string;
};

// Themed replacement for the native <select>, whose popup ignores the
// app's colors and looks different in every browser.
export function Select<T extends string>({
  value,
  options,
  onChange,
  title,
  className = "",
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, open, close);

  const current = options.find((o) => o.value === value);
  const pick = (next: T) => {
    setOpen(false);
    if (next !== value) onChange(next);
  };

  return (
    <div
      ref={ref}
      className={`relative ${className}`}
      onKeyDown={(e) => e.key === "Escape" && close()}
    >
      <button
        type="button"
        title={title}
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 bg-canvas border border-line rounded-md py-1.5 px-2 text-xs text-fg-muted hover:text-fg outline-none focus:border-blue-500 transition-colors"
      >
        <span className="truncate">{current?.label ?? value}</span>
        <FaChevronDown
          size={8}
          className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <ul className="absolute left-0 mt-1 min-w-full max-h-64 overflow-y-auto custom-scrollbar z-50 bg-panel border border-line-strong rounded shadow-xl py-1">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                onClick={() => pick(o.value)}
                className={`w-full flex items-center gap-2 px-3 py-1.5 text-left text-xs whitespace-nowrap hover:bg-card-hover ${o.value === value ? "text-fg" : "text-fg-muted"}`}
              >
                <FaCheck
                  size={8}
                  className={o.value === value ? "text-blue-500" : "invisible"}
                />
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
