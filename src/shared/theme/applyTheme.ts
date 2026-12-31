/**
 * Mirrors theme.css into the two places CSS can't reach:
 * the browser UI color (<meta name="theme-color">) and the favicon.
 * Runs once at startup, so changing theme.css updates these too.
 */
import { TOKENS, cssVarName } from "./index";

export function applyTheme() {
  const css = getComputedStyle(document.documentElement);
  // dev safety net: TOKENS (index.ts) and theme.css must list the same colors
  if (import.meta.env.DEV) {
    const missing = TOKENS.filter((t) => !css.getPropertyValue(cssVarName(t)).trim());
    if (missing.length) console.warn("[theme] in TOKENS but missing from theme.css:", missing.map(cssVarName));
  }
  const v = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
  const bg = v("void");
  const accent = v("primary");
  if (!bg || !accent) return;

  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bg);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${bg}"/><text x="50%" y="56%" text-anchor="middle" dominant-baseline="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="26" fill="${accent}">AM/</text></svg>`;
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (link) link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
