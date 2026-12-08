import { useState, type ReactNode } from "react";
import { PALETTE } from "../../utils/palette";

export const Field = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">
      {label}
    </span>
    {children}
  </div>
);

// Saves on Enter or blur, and only when the text actually changed.
export const TextField = ({
  value,
  onCommit,
  placeholder,
}: {
  value: string;
  onCommit: (value: string) => void;
  placeholder?: string;
}) => {
  const [draft, setDraft] = useState(value);
  const commit = () => {
    if (draft.trim() !== value) onCommit(draft.trim());
  };
  return (
    <input
      value={draft}
      placeholder={placeholder}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      className="w-full bg-[#121212] border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-200 outline-none focus:border-blue-500"
    />
  );
};

export function OptionGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: ReactNode; title: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex bg-[#121212] p-0.5 rounded border border-gray-800">
      {options.map((o) => (
        <button
          key={o.value}
          title={o.title}
          onClick={() => o.value !== value && onChange(o.value)}
          className={`flex-1 py-1 text-xs rounded ${o.value === value ? "bg-[#2A2A2D] text-white" : "text-gray-500 hover:text-gray-300"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// `undefined` stands for the default color, offered when allowDefault is set.
export const ColorSwatches = ({
  value,
  onChange,
  allowDefault = false,
}: {
  value: string | undefined;
  onChange: (color: string | undefined) => void;
  allowDefault?: boolean;
}) => (
  <div className="flex gap-1.5">
    {allowDefault && (
      <button
        title="Padrão"
        onClick={() => value !== undefined && onChange(undefined)}
        className={`w-5 h-5 rounded-full border border-gray-500 bg-[repeating-linear-gradient(45deg,#555_0_3px,#222_3px_6px)] ${value === undefined ? "ring-2 ring-white" : ""}`}
      />
    )}
    {PALETTE.map((color) => (
      <button
        key={color}
        title={color}
        onClick={() => value !== color && onChange(color)}
        className={`w-5 h-5 rounded-full border border-gray-700 ${value === color ? "ring-2 ring-white" : ""}`}
        style={{ backgroundColor: color }}
      />
    ))}
  </div>
);
