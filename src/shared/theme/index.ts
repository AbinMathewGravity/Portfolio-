/**
 * THEME — import everything look-related from here:
 *
 *   import { color, tone, font, ACCENT, accentAt } from "@/shared/theme";
 *
 * Values live in ./theme.css (Tailwind needs them as CSS). This file gives typed
 * handles to the same values, so components never hard-code a color or font.
 */
import type { Accent } from "@/content/types";

/** Every color token in theme.css, camelCase. Keep in sync with theme.css. */
export const TOKENS = [
  "primary", "primarySoft", "primaryDim", "accent", "accentSoft", "accentText", "accentDim", "tertiary", "tertiarySoft",
  "text", "mute", "doc",
  "void", "code", "deep", "card", "void2", "panel", "cardHi", "heroTop", "line",
  "metalLo", "metal", "metalHi",
] as const;
export type ColorToken = (typeof TOKENS)[number];

/** camelCase → CSS custom property name: accentText → --color-accent-text */
export const cssVarName = (t: ColorToken) => `--color-${t.replace(/[A-Z0-9]/g, (c) => `-${c.toLowerCase()}`)}`;

/** CSS references for inline styles: style={{ background: color.panel }} */
export const color = Object.fromEntries(TOKENS.map((t) => [t, `var(${cssVarName(t)})`])) as Record<ColorToken, string>;

/** A theme color at some opacity: tone("primary", 20) → 20% lime. */
export const tone = (c: ColorToken, pct: number) => `color-mix(in oklab, ${color[c]} ${pct}%, transparent)`;

/** Blend a theme color with another color: mix("primary", 60, "white") → lighter lime. */
export const mix = (c: ColorToken, pct: number, other = "white") => `color-mix(in oklab, ${color[c]} ${pct}%, ${other})`;

/** Fonts (families are set in theme.css). Prefer the classes font-display / font-sans / font-mono. */
export const font = { display: "var(--font-display)", sans: "var(--font-sans)", mono: "var(--font-mono)" } as const;

/**
 * Accent → Tailwind classes, for components that color by data (projects, journey, tags).
 * Full class strings so Tailwind can see them.
 */
export const ACCENT: Record<Accent, { text: string; bg: string; soft: string; border: string; hoverBorder: string; glow: string }> = {
  primary: { text: "text-primary", bg: "bg-primary", soft: "bg-primary/10", border: "border-primary/60", hoverBorder: "hover:border-primary/60", glow: "shadow-primary/60" },
  primarySoft: { text: "text-primary-soft", bg: "bg-primary-soft", soft: "bg-primary-soft/10", border: "border-primary-soft/60", hoverBorder: "hover:border-primary-soft/60", glow: "shadow-primary-soft/60" },
  accent: { text: "text-accent-text", bg: "bg-accent", soft: "bg-accent/10", border: "border-accent/60", hoverBorder: "hover:border-accent/60", glow: "shadow-accent/60" },
  tertiary: { text: "text-tertiary-soft", bg: "bg-tertiary", soft: "bg-tertiary/10", border: "border-tertiary/60", hoverBorder: "hover:border-tertiary/60", glow: "shadow-tertiary/60" },
  accentSoft: { text: "text-accent-text", bg: "bg-accent-soft", soft: "bg-accent-soft/10", border: "border-accent-soft/60", hoverBorder: "hover:border-accent-soft/60", glow: "shadow-accent-soft/60" },
};

/** Cycle accents for lists. */
export const ACCENT_CYCLE: Accent[] = ["primary", "accentSoft", "accent", "tertiary", "primarySoft"];
export const accentAt = (i: number) => ACCENT_CYCLE[i % ACCENT_CYCLE.length];

export { applyTheme } from "./applyTheme";
