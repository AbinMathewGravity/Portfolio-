// Shared motion presets so every section moves the same way.
// Same numbers as the CSS tokens in shared/theme/theme.css (--ease-rise, --rise-*).
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const RISE = { y: 16, duration: 0.7, stagger: 0.12 } as const;

const hidden = { opacity: 0, y: RISE.y };
const shown = { opacity: 1, y: 0 };
const timing = (i: number, base = 0) => ({ duration: RISE.duration, delay: base + i * RISE.stagger, ease: EASE_OUT });

/**
 * Below the fold: fade + rise the first time it scrolls into view (IntersectionObserver
 * under the hood, once). Starts as it peeks in (bottom 8% of the screen) so it never
 * pops after it is already visible. Stagger siblings with i = 0, 1, 2…
 */
export const reveal = (i = 0) => ({
  initial: hidden,
  whileInView: shown,
  viewport: { once: true, margin: "0px 0px -8% 0px" },
  transition: timing(i),
});

/** Above the fold / on mount: same move, plays as soon as `ready` (e.g. after the boot screen). */
export const enter = (i = 0, ready = true) => ({
  initial: hidden,
  animate: ready ? shown : hidden,
  transition: timing(i),
});

/** List items on mount (re-plays when the list changes). Tighter stagger for long lists. */
export const listItem = (i = 0, base = 0.15) => ({
  initial: hidden,
  animate: shown,
  transition: { duration: RISE.duration, delay: base + i * 0.06, ease: EASE_OUT },
});

/** Like listItem, but waits until scrolled into view. */
export const revealItem = (i = 0, base = 0.15) => ({
  initial: hidden,
  whileInView: shown,
  viewport: { once: true, margin: "0px 0px -8% 0px" },
  transition: { duration: RISE.duration, delay: base + i * 0.06, ease: EASE_OUT },
});
