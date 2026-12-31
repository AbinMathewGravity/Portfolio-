import type { Accent } from "@/content/types";
import { cn } from "@/shared/lib/cn";
import { ACCENT } from "@/shared/theme";

/** Status dot with a ping ring. `pings` limits loops (0 = forever). */
export function PulseDot({ accent = "primary", size = 2, pings = 0 }: { accent?: Accent; size?: 1.5 | 2 | 2.5; pings?: number }) {
  const s = { 1.5: "h-1.5 w-1.5", 2: "h-2 w-2", 2.5: "h-2.5 w-2.5" }[size];
  const bg = ACCENT[accent].bg;
  return (
    <span className={cn("relative inline-flex shrink-0", s)}>
      <span className={cn("absolute inset-0 animate-ping rounded-full opacity-70", bg)} style={pings ? { animationIterationCount: pings } : undefined} />
      <span className={cn("relative rounded-full", s, bg)} />
    </span>
  );
}
