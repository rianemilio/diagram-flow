import { FaMoon, FaSun } from "react-icons/fa";
import { useTheme } from "../../hooks/useTheme";

export function ThemeToggle({ className }: { className: string }) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      onClick={toggleTheme}
      className={className}
      title={dark ? "Tema claro" : "Tema escuro"}
    >
      {dark ? <FaSun size={12} /> : <FaMoon size={12} />}
    </button>
  );
}
