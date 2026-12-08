import { IconCard } from "./IconCard";
import type { PaletteIcon } from "./paletteFilter";

export const IconGrid = ({ icons }: { icons: PaletteIcon[] }) => (
  <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-10">
    <div className="grid grid-cols-3 gap-2 content-start">
      {icons.map((icon) => (
        <IconCard key={icon.id} icon={icon} />
      ))}
      {icons.length === 0 && (
        <div className="col-span-3 text-center text-fg-subtle text-xs py-8">
          Nenhum serviço encontrado.
        </div>
      )}
    </div>
  </div>
);
