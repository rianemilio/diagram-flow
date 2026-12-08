import type { IconType } from "react-icons";
import {
  FaMobileAlt,
  FaLaptop,
  FaUser,
  FaGlobe,
  FaServer,
  FaDatabase,
} from "react-icons/fa";

export type GenericIcon = {
  id: string;
  label: string;
  category: string;
  Icon: IconType;
  colorClass: string;
};

export const GENERIC_ICONS: GenericIcon[] = [
  { id: "FaMobileAlt", label: "App Mobile", category: "Client", Icon: FaMobileAlt, colorClass: "text-gray-300" },
  { id: "FaLaptop", label: "Web App", category: "Client", Icon: FaLaptop, colorClass: "text-gray-300" },
  { id: "FaUser", label: "Usuário", category: "Client", Icon: FaUser, colorClass: "text-gray-300" },
  { id: "FaGlobe", label: "Internet", category: "Network", Icon: FaGlobe, colorClass: "text-blue-400" },
  { id: "FaServer", label: "Servidor genérico", category: "Compute", Icon: FaServer, colorClass: "text-gray-300" },
  { id: "FaDatabase", label: "Banco genérico", category: "Storage", Icon: FaDatabase, colorClass: "text-purple-400" },
];

export const genericIconById: Record<string, GenericIcon> = Object.fromEntries(
  GENERIC_ICONS.map((icon) => [icon.id, icon]),
);
