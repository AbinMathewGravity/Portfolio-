/**
 * Cursor spotlight: a soft light that follows the mouse inside a card.
 * Add className SPOTLIGHT and spread {...spotlight} on the element.
 * Writes two CSS vars (no React re-render); tint with style={{ "--spot": color }}.
 */
export const SPOTLIGHT = "spotlight";

export const spotlight = {
  onPointerMove(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  },
};
