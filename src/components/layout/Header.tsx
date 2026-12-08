import { FaDownload } from "react-icons/fa";

export const Header = ({ onExport }: { onExport: () => void }) => (
  <header className="h-14 border-b border-gray-800 bg-[#18181B] flex items-center justify-between px-6 z-10 shrink-0">
    <h1 className="text-blue-500 font-bold tracking-widest text-sm uppercase">
      Diagram Flow
    </h1>

    <div className="flex gap-3">
      <button
        onClick={onExport}
        className="flex items-center gap-2 bg-[#252525] text-gray-200 px-4 py-1.5 rounded border border-gray-700 text-sm hover:bg-[#333]"
      >
        <FaDownload /> Exportar
      </button>
    </div>
  </header>
);
