import { animate, m, useInView, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef } from "react";

/** Counts from 0 to `value` once in view. Renders via motion value (no React re-render per frame). */
export function CountUp({ value, delay = 0, duration = 1.4 }: { value: number; delay?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px 0px" });
  const count = useMotionValue(0);
  const shown = useTransform(count, (v) => Math.round(v));
  useEffect(() => {
    if (!inView) return;
    const c = animate(count, value, { duration, delay, ease: "easeOut" });
    return () => c.stop();
  }, [inView, value, delay, duration, count]);
  return <m.span ref={ref}>{shown}</m.span>;
}
