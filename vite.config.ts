import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const ICONS_DIR = fileURLToPath(new URL("./public/icons", import.meta.url));
const MANIFEST_ID = "virtual:icon-manifest";

// Lists the SVGs under public/icons, by provider folder, as a virtual
// module. The icons are served as plain files: importing each one would
// make ~1,200 modules, slowing the dev server and padding the bundle.
function iconManifest(): Plugin {
  const list = () =>
    Object.fromEntries(
      readdirSync(ICONS_DIR).map((provider) => [
        provider,
        readdirSync(`${ICONS_DIR}/${provider}`, { recursive: true })
          // Forward slashes on every OS, as in URLs.
          .map((file) => String(file).replaceAll("\\", "/"))
          .filter((file) => file.endsWith(".svg")),
      ]),
    );
  return {
    name: "icon-manifest",
    resolveId: (id) => (id === MANIFEST_ID ? `\0${id}` : undefined),
    load: (id) =>
      id === `\0${MANIFEST_ID}`
        ? `export default ${JSON.stringify(list())};`
        : undefined,
  };
}

// https://vite.dev/config/
// GitHub Pages serves the app under /<repo>/, so the deploy workflow sets
// BASE_PATH; dev and local builds stay at the root.
// The MCP server (npm run build:mcp) is an SSR build: it reads the icons
// from the manifest only, so public/ is not copied next to it.
export default defineConfig(({ command, isSsrBuild }) => ({
  base: command === "build" ? (process.env.BASE_PATH ?? "/") : "/",
  publicDir: isSsrBuild ? false : "public",
  plugins: [react(), tailwindcss(), iconManifest()],
}));
