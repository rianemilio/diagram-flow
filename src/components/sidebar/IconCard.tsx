import { iconUrl } from "../../utils/iconRegistry";
import { iconToCode } from "../../utils/genericIcons";
import { withoutVendorPrefix } from "../../utils/iconNaming";
import { useTheme } from "../../hooks/useTheme";
import { useDiagramStore } from "../../hooks/useDiagramStore";
import { useIsCodeMode } from "../../hooks/useIsCodeMode";
import { appendNode } from "../../dsl/insert";
import { startDrag } from "./drag";
import type { PaletteIcon } from "./paletteFilter";

// In code mode an icon is added by writing it, so a click appends its
// declaration to the code instead of dragging a node onto the canvas.
const addToCode = (icon: PaletteIcon) => {
  const { source, setSource } = useDiagramStore.getState();
  setSource(
    appendNode(
      source,
      withoutVendorPrefix(icon.label),
      `icon: ${iconToCode(icon.id)}`,
    ),
  );
};

const GLYPH = "group-hover:scale-110 transition-transform";

export function IconCard({ icon }: { icon: PaletteIcon }) {
  const codeMode = useIsCodeMode();
  const theme = useTheme((s) => s.theme);

  return (
    <div
      draggable={!codeMode}
      onClick={codeMode ? () => addToCode(icon) : undefined}
      onDragStart={(e) =>
        startDrag(e, { nodeType: "service", label: icon.label, icon: icon.id })
      }
      className={`flex flex-col items-center justify-between px-1 py-2 h-24 rounded-lg bg-card border border-line ${codeMode ? "cursor-pointer" : "cursor-grab"} hover:border-blue-500 hover:bg-card-hover transition-all gap-1 group overflow-hidden relative`}
      title={
        codeMode
          ? `Adicionar ao código: [icon: ${iconToCode(icon.id)}]`
          : `${icon.label} (${icon.category})`
      }
    >
      <div className="flex-1 flex items-center justify-center w-full">
        {"url" in icon ? (
          <img
            src={iconUrl(icon, theme)}
            alt={icon.id}
            className={`w-8 h-8 object-contain ${GLYPH}`}
          />
        ) : (
          <icon.Icon className={`w-7 h-7 ${icon.colorClass} ${GLYPH}`} />
        )}
      </div>
      <span className="text-[10px] text-center text-fg-muted group-hover:text-fg line-clamp-3 break-words w-full leading-tight">
        {withoutVendorPrefix(icon.label)}
      </span>
    </div>
  );
}
