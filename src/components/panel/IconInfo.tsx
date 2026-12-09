import { useState } from "react";
import { ServiceIcon } from "../nodes/ServiceIcon";
import { IconPicker } from "./IconPicker";
import { iconRegistry } from "../../utils/iconRegistry";
import { genericIconById, iconToCode } from "../../utils/genericIcons";

// A node's own name often hides the service behind it ("Worker de fotos"),
// so the panel names the icon and the slug that writes it in code.
// "Trocar" searches for another one to put in its place.
export function IconInfo({
  icon,
  onChange,
}: {
  icon: string;
  onChange: (icon: string) => void;
}) {
  const [picking, setPicking] = useState(false);
  const name = iconRegistry[icon]?.label ?? genericIconById[icon]?.label;
  const pick = (next: string) => {
    setPicking(false);
    if (next !== icon) onChange(next);
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 shrink-0 flex items-center justify-center">
          <ServiceIcon icon={icon} label={name ?? icon} />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-sm text-fg truncate">
            {name ?? "Ícone desconhecido"}
          </span>
          <code className="text-xs text-fg-subtle font-mono truncate select-text">
            {iconToCode(icon)}
          </code>
        </div>
        <button
          onClick={() => setPicking(!picking)}
          className="ml-auto px-2 py-1 rounded text-xs text-fg-muted border border-line hover:bg-raised"
        >
          {picking ? "Fechar" : "Trocar"}
        </button>
      </div>
      {picking && <IconPicker onPick={pick} />}
    </div>
  );
}
