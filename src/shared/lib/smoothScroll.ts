import Lenis from "lenis";
import { cancelFrame, frame } from "motion/react";

// Smooth (inertia) wheel scrolling for mouse/trackpad users.
// Touch devices keep native scrolling — it's already smooth there.
let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis) return () => {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  if (reduce || !fine) return () => {};

  lenis = new Lenis({
    lerp: 0.12, // lower = floatier
    wheelMultiplier: 1,
    allowNestedScroll: true, // terminal, editor, journey track keep their own scroll
    anchors: true, // #section links; sections use scroll-mt-24 so they stop below the nav
  });
  // Drive Lenis from Motion's frame loop: scroll moves first, then every parallax
  // layer renders in the SAME frame (two separate rAF loops = 1-frame lag = jitter).
  const tick = ({ timestamp }: { timestamp: number }) => lenis?.raf(timestamp);
  frame.update(tick, true);
  return () => {
    cancelFrame(tick);
    lenis?.destroy();
    lenis = null;
  };
}

/** Scroll to a section by id — smooth with Lenis, native fallback otherwise. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el); // respects the section's scroll-margin-top
  else el.scrollIntoView({ behavior: "smooth" });
}
