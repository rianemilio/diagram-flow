import { useCallback, useRef, useState } from "react";
import { FaCheck, FaChevronDown, FaDownload } from "react-icons/fa";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useExport } from "../../hooks/useExport";
import { copyShareLink } from "../../hooks/useSharedLink";
import { useExportSettings } from "../../hooks/useExportSettings";
import type { ExportScale } from "../../utils/exportOptions";

const SCALES: ExportScale[] = [1, 2, 3];
const ITEM = "w-full px-3 py-1.5 text-left text-sm text-fg hover:bg-card-hover";

export function ExportMenu() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { downloadPng, downloadSvg, copyPng, downloadCode } = useExport();
  const { transparent, scale, update } = useExportSettings();

  const close = useCallback(() => setOpen(false), []);
  // Copying leaves nothing to see, so the button confirms it for a moment.
  const [copied, setCopied] = useState(false);
  const copy = (action: () => Promise<unknown>) => () => {
    setOpen(false);
    void action().then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  useClickOutside(menuRef, open, close);

  const run = (action: () => unknown) => () => {
    setOpen(false);
    action();
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 bg-card text-fg px-4 py-1.5 rounded border border-line-strong text-sm hover:bg-raised"
      >
        {copied ? (
          <>
            <FaCheck className="text-green-500" /> Copiado
          </>
        ) : (
          <>
            <FaDownload /> Exportar <FaChevronDown size={9} />
          </>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-56 z-50 bg-panel border border-line-strong rounded shadow-xl py-1">
          <button className={ITEM} onClick={run(downloadPng)}>
            Baixar PNG
          </button>
          <button className={ITEM} onClick={run(downloadSvg)}>
            Baixar SVG
          </button>
          <button className={ITEM} onClick={copy(copyPng)}>
            Copiar PNG
          </button>
          <button className={ITEM} onClick={copy(copyShareLink)}>
            Copiar link do diagrama
          </button>
          <button className={ITEM} onClick={run(downloadCode)}>
            Baixar código (.txt)
          </button>
          <hr className="my-1 border-line" />
          <label className="flex items-center gap-2 px-3 py-1.5 text-sm text-fg-muted cursor-pointer">
            <input
              type="checkbox"
              checked={transparent}
              onChange={(e) => update({ transparent: e.target.checked })}
            />
            Fundo transparente
          </label>
          <div className="flex items-center justify-between px-3 py-1.5 text-sm text-fg-muted">
            Escala
            <div className="flex gap-1">
              {SCALES.map((s) => (
                <button
                  key={s}
                  onClick={() => update({ scale: s })}
                  className={`px-2 py-0.5 rounded text-xs ${s === scale ? "bg-raised text-fg" : "hover:text-fg"}`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
