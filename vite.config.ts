import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Hundreds of icons inlined as base64 bloat the main chunk; emit them
    // as files so the browser only fetches the ones on screen.
    assetsInlineLimit: (filePath) => (filePath.endsWith(".svg") ? false : undefined),
  },
});
