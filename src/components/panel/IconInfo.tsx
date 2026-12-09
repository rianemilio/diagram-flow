import { ServiceIcon } from "../nodes/ServiceIcon";
import { iconRegistry } from "../../utils/iconRegistry";
import { genericIconById, iconToCode } from "../../utils/genericIcons";

// A node's own name often hides the service behind it ("Worker de fotos"),
// so the panel names the icon and the slug that writes it in code.
export function IconInfo({ icon }: { icon: string }) {
  const name = iconRegistry[icon]?.label ?? genericIconById[icon]?.label;
  return (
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
    </div>
  );
}
