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
  // How the icon is written in diagram code: [icon: user].
  slug: string;
  label: string;
  category: string;
  Icon: IconType;
  colorClass: string;
};

export const GENERIC_ICONS: GenericIcon[] = [
  {
    id: "FaMobileAlt",
    slug: "mobile",
    label: "App Mobile",
    category: "Client",
    Icon: FaMobileAlt,
    colorClass: "text-gray-300",
  },
  {
    id: "FaLaptop",
    slug: "laptop",
    label: "Web App",
    category: "Client",
    Icon: FaLaptop,
    colorClass: "text-gray-300",
  },
  {
    id: "FaUser",
    slug: "user",
    label: "Usuário",
    category: "Client",
    Icon: FaUser,
    colorClass: "text-gray-300",
  },
  {
    id: "FaGlobe",
    slug: "internet",
    label: "Internet",
    category: "Network",
    Icon: FaGlobe,
    colorClass: "text-blue-400",
  },
  {
    id: "FaServer",
    slug: "server",
    label: "Servidor genérico",
    category: "Compute",
    Icon: FaServer,
    colorClass: "text-gray-300",
  },
  {
    id: "FaDatabase",
    slug: "database",
    label: "Banco genérico",
    category: "Storage",
    Icon: FaDatabase,
    colorClass: "text-purple-400",
  },
];

export const genericIconById: Record<string, GenericIcon> = Object.fromEntries(
  GENERIC_ICONS.map((icon) => [icon.id, icon]),
);

const genericIconBySlug: Record<string, GenericIcon> = Object.fromEntries(
  GENERIC_ICONS.map((icon) => [icon.slug, icon]),
);

// Generic icons are stored by id (FaUser) but written in code by slug (user).
export const iconToCode = (icon: string) => genericIconById[icon]?.slug ?? icon;
export const iconFromCode = (icon: string) =>
  genericIconBySlug[icon]?.id ?? icon;
