import { cn } from "@/shared/lib/cn";

/** Endless sliding row of skills. Pauses on hover. */
export function SkillMarquee({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const row = (hidden?: boolean) => (
    <div aria-hidden={hidden} className="flex shrink-0 gap-3 pr-3">
      {items.map((s) => (
        <span key={s} className="whitespace-nowrap rounded-full border border-line bg-panel px-4 py-1.5 font-mono text-xs text-mute transition hover:border-primary/50 hover:text-primary">
          {s}
        </span>
      ))}
    </div>
  );
  return (
    <div className="group flex overflow-hidden">
      <div className={cn("marquee flex group-hover:[animation-play-state:paused]", reverse && "[animation-direction:reverse]")}>
        {row()}
        {row(true)}
      </div>
    </div>
  );
}
