import { useState } from "react";

type Props = {
  value: string;
  onCommit: (value: string) => void;
  className?: string;
  inputClassName?: string;
  // Open straight in edit mode, e.g. to add a label that does not exist yet.
  startEditing?: boolean;
  onClose?: () => void;
  // Off in code mode, where the code is the only way to rename things.
  editable?: boolean;
};

// Double-click to edit; Enter or blur saves, Escape cancels. Only a real
// change is committed, so opening the editor never creates an undo step.
export const InlineLabel = ({
  value,
  onCommit,
  className = "",
  inputClassName = "",
  startEditing = false,
  onClose,
  editable = true,
}: Props) => {
  const [draft, setDraft] = useState<string | null>(
    startEditing ? value : null,
  );

  const close = () => {
    setDraft(null);
    onClose?.();
  };

  const finish = () => {
    const next = draft?.trim();
    close();
    if (next && next !== value) onCommit(next);
  };

  if (draft === null)
    return (
      <span
        className={`${editable ? "cursor-text" : ""} ${className}`}
        onDoubleClick={editable ? () => setDraft(value) : undefined}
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
        if (e.key === "Escape") close();
      }}
      className={`nodrag bg-transparent border-none outline-none ${inputClassName}`}
    />
  );
};
