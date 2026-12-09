import type { Accent } from "@/content/types";

/**
 * One color map for the whole site (complementary pairs: blue↔orange, purple↔yellow).
 * Full class strings so Tailwind can see them.
 */
export const ACCENT: Record<
  Accent,
  { text: string; bg: string; soft: string; border: string; hoverBorder: string; glow: string }
> = {
  blue: { text: "text-blue-glow", bg: "bg-blue", soft: "bg-blue/10", border: "border-blue/60", hoverBorder: "hover:border-blue/60", glow: "shadow-blue/60" },
  orange: { text: "text-orange", bg: "bg-orange", soft: "bg-orange/10", border: "border-orange/60", hoverBorder: "hover:border-orange/60", glow: "shadow-orange/60" },
  purple: { text: "text-purple", bg: "bg-purple", soft: "bg-purple/10", border: "border-purple/60", hoverBorder: "hover:border-purple/60", glow: "shadow-purple/60" },
  yellow: { text: "text-yellow", bg: "bg-yellow", soft: "bg-yellow/10", border: "border-yellow/60", hoverBorder: "hover:border-yellow/60", glow: "shadow-yellow/60" },
};

/** Cycle accents for lists. */
export const ACCENT_CYCLE: Accent[] = ["orange", "blue", "purple", "yellow"];
export const accentAt = (i: number) => ACCENT_CYCLE[i % ACCENT_CYCLE.length];

/** Any theme color at some opacity, for inline styles: tone("orange", 20). Reads theme.css. */
export const tone = (color: Accent | "text" | "void" | "line", pct: number) =>
  `color-mix(in oklab, var(--color-${color}) ${pct}%, transparent)`;
