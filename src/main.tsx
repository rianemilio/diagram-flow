import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/kalam/latin-400.css";
import "@fontsource/kalam/latin-700.css";
import "./index.css";
import App from "./App.tsx";

// Only in a build: in dev a worker would serve stale modules.
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
