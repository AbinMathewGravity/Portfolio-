import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { cssVarName, type ColorToken } from "@/shared/theme";

/** Canvas needs real values, not var(): read them from the theme. */
const themeColor = (t: ColorToken) => getComputedStyle(document.documentElement).getPropertyValue(cssVarName(t)).trim();

const DURATION = 1100; // ms for all cells to clear
const FLASH = 360;    // ms each cell glows and fades before it is gone

/**
 * Entrance reveal: when scrolled into view, the content appears block by block
 * as a grid of "pixels" flashes (cobalt → lime) and drops away in random order.
 * Drawn on one canvas (not 100+ DOM cells), then removed.
 */
export function PixelReveal({ children, cols = 12, rows = 14, className }: { children: ReactNode; cols?: number; rows?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });
  const reduce = useReducedMotion();
  const [done, setDone] = useState(false);

  // Paint the full cover right away so content never flashes before the reveal.
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || reduce) return;
    const box = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.round(box.width * dpr));
    cv.height = Math.max(1, Math.round(box.height * dpr));
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = themeColor("void");
    ctx.fillRect(0, 0, cv.width, cv.height);
  }, [reduce]);

  useEffect(() => {
    if (!inView || reduce) return;
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) { setDone(true); return; }

    const n = cols * rows;
    const start = Array.from({ length: n }, () => Math.random() * DURATION);
    const cw = cv.width / cols, ch = cv.height / rows;
    const void_ = themeColor("void"), cobalt = themeColor("accent"), lime = themeColor("primary");
    const t0 = performance.now();
    let raf = 0;

    const draw = (now: number) => {
      const t = now - t0;
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let i = 0; i < n; i++) {
        const k = t - start[i];
        if (k >= FLASH) continue; // gone
        const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
        // waiting cells stay dark; then a soft cobalt→lime glow that fades out (no hard flash)
        const f = k < 0 ? 0 : k / FLASH;
        ctx.fillStyle = k < 0 ? void_ : f < 0.5 ? cobalt : lime;
        ctx.globalAlpha = k < 0 ? 1 : 0.45 * (1 - f);
        ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(cw), Math.ceil(ch));
      }
      ctx.globalAlpha = 1;
      if (t < DURATION + FLASH) raf = requestAnimationFrame(draw);
      else setDone(true);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, cols, rows]);

  return (
    <div ref={ref} className={cn(!/\b(absolute|fixed|sticky)\b/.test(className ?? "") && "relative", className)}>
      {children}
      {!done && !reduce && (
        <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 h-full w-full rounded-[inherit]" />
      )}
    </div>
  );
}
