import { useMemo } from "react";

function stars(n: number, seed: number) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, () => {
    const a = (0.25 + rnd() * 0.75).toFixed(2);
    return `${Math.round(rnd() * 2400)}px ${Math.round(rnd() * 1400)}px color-mix(in oklab, var(--color-text) ${Math.round(+a * 100)}%, transparent)`;
  }).join(",");
}

// Two box-shadow layers = hundreds of stars, 2 DOM nodes, opacity-only twinkle.
export function Starfield() {
  const [a, b] = useMemo(() => [stars(160, 7), stars(70, 91)], []);
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <div className="twinkle absolute left-0 top-0 h-px w-px rounded-full" style={{ boxShadow: a }} />
      <div className="twinkle-slow absolute left-0 top-0 h-[2px] w-[2px] rounded-full" style={{ boxShadow: b }} />
    </div>
  );
}
