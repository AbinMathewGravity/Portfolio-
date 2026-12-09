import { m, useTransform, type MotionValue } from "motion/react";

const SHAPES = [
  "polygon(20% 0%, 90% 15%, 100% 70%, 45% 100%, 0% 55%)",
  "polygon(35% 0%, 100% 35%, 80% 100%, 10% 85%, 0% 25%)",
  "polygon(10% 10%, 75% 0%, 100% 55%, 60% 100%, 0% 70%)",
];

type Shard = { x: string; y: string; size: number; depth: number; rot: number; lit?: boolean; dur: number };

// depth > 1 sits in front of the laptop and moves more (parallax).
export const SHARDS: Shard[] = [
  { x: "6%", y: "16%", size: 34, depth: 0.5, rot: 20, dur: 8 },
  { x: "16%", y: "62%", size: 52, depth: 0.7, rot: -15, lit: true, dur: 9 },
  { x: "26%", y: "10%", size: 22, depth: 0.4, rot: 40, dur: 7 },
  { x: "46%", y: "6%", size: 18, depth: 0.3, rot: 10, lit: true, dur: 6 },
  { x: "70%", y: "12%", size: 40, depth: 0.6, rot: -30, dur: 10 },
  { x: "84%", y: "40%", size: 28, depth: 0.5, rot: 60, lit: true, dur: 8 },
  { x: "90%", y: "70%", size: 46, depth: 0.8, rot: 5, dur: 11 },
  { x: "4%", y: "82%", size: 64, depth: 1.6, rot: -25, dur: 12 },
  { x: "78%", y: "84%", size: 30, depth: 1.4, rot: 35, lit: true, dur: 9 },
  { x: "58%", y: "88%", size: 20, depth: 1.2, rot: 15, dur: 7 },
];

export function Shards({ mx, my, layer }: { mx: MotionValue<number>; my: MotionValue<number>; layer: "back" | "front" }) {
  const list = SHARDS.filter((s) => (layer === "front" ? s.depth > 1 : s.depth <= 1));
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${layer === "front" ? "z-20" : "z-0"}`}>
      {list.map((s, i) => <ShardPiece key={i} s={s} shape={SHAPES[i % SHAPES.length]} mx={mx} my={my} />)}
    </div>
  );
}

function ShardPiece({ s, shape, mx, my }: { s: Shard; shape: string; mx: MotionValue<number>; my: MotionValue<number> }) {
  const x = useTransform(mx, (v) => v * -40 * s.depth);
  const y = useTransform(my, (v) => v * -30 * s.depth);
  return (
    <m.div style={{ x, y, left: s.x, top: s.y }} className="absolute">
      {s.lit && (
        <div className="absolute -inset-6 rounded-full" style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--color-orange) 25%, transparent), transparent 70%)" }} />
      )}
      <div
        className="shard"
        style={{
          width: s.size,
          height: s.size * 0.85,
          clipPath: shape,
          ["--r" as string]: `${s.rot}deg`,
          animationDuration: `${s.dur}s`,
          background: s.lit
            ? "linear-gradient(135deg, color-mix(in oklab, var(--color-orange) 60%, white), var(--color-orange) 35%, color-mix(in oklab, var(--color-orange) 35%, black))"
            : "linear-gradient(135deg, var(--color-mute), var(--color-metal-hi) 45%, var(--color-void))",
        }}
      />
    </m.div>
  );
}
