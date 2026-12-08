import { useState } from "react";

type Props = {
  value: string;
  onCommit: (value: string) => void;
  className?: string;
  inputClassName?: string;
};

// Double-click to edit; Enter or blur saves, Escape cancels. Only a real
// change is committed, so opening the editor never creates an undo step.
export const InlineLabel = ({
  value,
  onCommit,
  className = "",
  inputClassName = "",
}: Props) => {
  const [draft, setDraft] = useState<string | null>(null);

  const finish = () => {
    const next = draft?.trim();
    setDraft(null);
    if (next && next !== value) onCommit(next);
  };

  if (draft === null)
    return (
      <span
        className={`cursor-text ${className}`}
        onDoubleClick={() => setDraft(value)}
      >
        {value}
      </span>
    );

  return (
    <input
      autoFocus
      value={draft}
      size={Math.max(draft.length, 4)}
      onChange={(e) => setDraft(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={finish}
      onKeyDown={(e) => {
        if (e.key === "Enter") finish();
        if (e.key === "Escape") setDraft(null);
      }}
      className={`nodrag bg-transparent border-none outline-none ${inputClassName}`}
    />
  );
};
