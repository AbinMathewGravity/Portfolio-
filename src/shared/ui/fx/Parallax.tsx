import { m, useReducedMotion, useTransform } from "motion/react";
import { useScrollProgress } from "@/shared/hooks/useScrollProgress";
import { useRef, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

/** Moves its content on scroll. speed > 0 = slower than the page (drifts down), < 0 = faster. */
export function Parallax({ children, speed = 0.15, className }: { children: ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const scrollYProgress = useScrollProgress(ref);
  const y = useTransform(scrollYProgress, [0, 1], [`${-speed * 100}%`, `${speed * 100}%`]);
  return (
    <m.div ref={ref} style={reduce ? undefined : { y }} className={cn("will-change-transform", className)}>
      {children}
    </m.div>
  );
}

/** Giant outlined word that slides sideways behind a section as you scroll. */
export function ParallaxWord({ word, className }: { word: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const scrollYProgress = useScrollProgress(ref);
  const x = useTransform(scrollYProgress, [0, 1], ["8%", "-28%"]);
  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-x-0 overflow-hidden", className)}>
      <m.p style={reduce ? undefined : { x }} className="outline-word whitespace-nowrap font-display font-bold leading-none tracking-tighter">
        {word} · {word} · {word}
      </m.p>
    </div>
  );
}
