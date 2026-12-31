import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/shared/styles/global.css";
import { App } from "@/app/App";
import { applyTheme } from "@/shared/theme";

applyTheme();

// Reveal the app once web fonts are ready (or after 700ms at most) — no text blink.
const showApp = () => document.documentElement.classList.add("ready");
Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 700))]).then(showApp, showApp);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
