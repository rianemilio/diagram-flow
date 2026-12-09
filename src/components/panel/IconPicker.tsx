import { useMemo, useState } from "react";
import { ServiceIcon } from "../nodes/ServiceIcon";
import { FIELD } from "../ui/fieldStyle";
import { getIconList } from "../../utils/iconRegistry";
import { GENERIC_ICONS } from "../../utils/genericIcons";
import {
  ALL_CATEGORIES,
  filterIcons,
  type PaletteIcon,
} from "../sidebar/paletteFilter";

const ALL_ICONS: PaletteIcon[] = [...GENERIC_ICONS, ...getIconList()];
// Enough to find one by typing, without drawing hundreds of images.
const MAX_RESULTS = 40;

const providerOf = (icon: PaletteIcon) =>
  "provider" in icon ? icon.provider : "Geral";

// Searches every icon by name or category and picks one.
export function IconPicker({ onPick }: { onPick: (iconId: string) => void }) {
  const [term, setTerm] = useState("");
  const results = useMemo(
    () => filterIcons(ALL_ICONS, term, ALL_CATEGORIES).slice(0, MAX_RESULTS),
    [term],
  );

  return (
    <div className="flex flex-col gap-1.5">
      <input
        autoFocus
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Buscar ícone..."
        className={`w-full px-2 py-1.5 ${FIELD}`}
      />
      <ul className="max-h-56 overflow-y-auto custom-scrollbar">
        {results.map((icon) => (
          <li key={icon.id}>
            <button
              onClick={() => onPick(icon.id)}
              className="w-full flex items-center gap-2 px-1.5 py-1 rounded text-left hover:bg-card-hover"
            >
              <span className="w-5 h-5 shrink-0 flex items-center justify-center">
                <ServiceIcon icon={icon.id} label={icon.label} />
              </span>
              <span className="flex-1 text-xs text-fg truncate">
                {icon.label}
              </span>
              <span className="text-[10px] text-fg-subtle">
                {providerOf(icon)}
              </span>
            </button>
          </li>
        ))}
        {results.length === 0 && (
          <li className="py-3 text-center text-xs text-fg-subtle">
            Nenhum ícone encontrado.
          </li>
        )}
      </ul>
    </div>
  );
}
