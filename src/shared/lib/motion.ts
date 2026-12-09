// Shared motion presets so every section moves the same way.
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Fade-up when scrolled into view, staggered by index. */
export const reveal = (i = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px 0px" },
  transition: { duration: 0.55, delay: i * 0.07, ease: EASE_OUT },
});

/** Small slide-in for list items. */
export const listItem = (i = 0, base = 0.15) => ({
  initial: { opacity: 0, x: -10 },
  animate: { opacity: 1, x: 0 },
  transition: { delay: base + i * 0.06 },
});

/** Like listItem, but waits until scrolled into view. */
export const revealItem = (i = 0, base = 0.15) => ({
  initial: { opacity: 0, x: -12 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true },
  transition: { delay: base + i * 0.06 },
});
