import { FaTable } from "react-icons/fa";
import { addTable } from "../../hooks/useErEditing";

// ER diagrams grow by clicking: the new table is written into the code.
export const TableCard = () => (
  <button
    onClick={addTable}
    title="Adicionar uma tabela"
    className="group flex items-center gap-2 px-3 h-11 rounded-md bg-card border border-line hover:border-blue-500 hover:bg-card-hover text-sm text-fg-muted transition-all"
  >
    <FaTable size={12} className="group-hover:text-blue-500" /> Tabela
  </button>
);
