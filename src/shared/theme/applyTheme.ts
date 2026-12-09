/**
 * Mirrors theme.css into the two places CSS can't reach:
 * the browser UI color (<meta name="theme-color">) and the favicon.
 * Runs once at startup, so changing theme.css updates these too.
 */
export function applyTheme() {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
  const bg = v("void");
  const accent = v("orange");
  if (!bg || !accent) return;

  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bg);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${bg}"/><text x="50%" y="56%" text-anchor="middle" dominant-baseline="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="26" fill="${accent}">AM/</text></svg>`;
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (link) link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
