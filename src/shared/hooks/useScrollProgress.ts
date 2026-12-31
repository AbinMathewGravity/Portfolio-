import { motionValue, useTransform, type MotionValue } from "motion/react";
import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * Cheap scroll tracking.
 *
 * Motion's useScroll({ target }) re-reads offsetTop / scrollHeight for EVERY tracked
 * element on EVERY scroll frame. With ~15 parallax layers + smooth scroll that forces
 * layout many times per frame = stutter.
 *
 * Here: one passive listener writes window.scrollY into one shared MotionValue,
 * and each element's position is measured only when the layout changes (resize).
 * Per frame = a little math, zero layout reads.
 */
export const pageY: MotionValue<number> = motionValue(typeof window === "undefined" ? 0 : window.scrollY);
if (typeof window !== "undefined") {
  window.addEventListener("scroll", () => pageY.set(window.scrollY), { passive: true });
}

/** Bumped after every re-measure so progress values refresh even without a scroll. */
const layoutTick = motionValue(0);

/** Re-measure callbacks run when the page or window changes size. */
const measurers = new Set<() => void>();
let ro: ResizeObserver | null = null;
let queued = false;
const remeasureAll = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; measurers.forEach((m) => m()); layoutTick.set(layoutTick.get() + 1); });
};
function watch(fn: () => void) {
  if (!ro && typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(remeasureAll);
    ro.observe(document.body);
    window.addEventListener("resize", remeasureAll, { passive: true });
  }
  measurers.add(fn);
  return () => { measurers.delete(fn); };
}

/** Page top of an element, ignoring transforms (so parallax never measures itself). */
function pageTop(el: HTMLElement) {
  let top = 0;
  for (let o: HTMLElement | null = el; o; o = o.offsetParent as HTMLElement | null) top += o.offsetTop;
  return top;
}

/**
 * 0 → 1 progress of an element through the viewport.
 *  - "through": starts when its top enters the bottom of the screen, ends when its bottom leaves the top
 *  - "leave":   starts when its top is at the top of the screen, ends when its bottom passes the top
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, mode: "through" | "leave" = "through") {
  const box = useRef({ start: 0, len: 1 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const top = pageTop(el), h = el.offsetHeight, vh = window.innerHeight;
      box.current = mode === "through" ? { start: top - vh, len: Math.max(1, h + vh) } : { start: top, len: Math.max(1, h) };
    };
    measure();
    return watch(measure);
  }, [ref, mode]);

  return useTransform([pageY, layoutTick], ([y]: number[]) => Math.min(1, Math.max(0, (y - box.current.start) / box.current.len)));
}
