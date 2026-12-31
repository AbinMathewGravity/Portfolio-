import type { Project } from "@/content/types";
import { cn } from "@/shared/lib/cn";
import { ACCENT } from "@/shared/theme";

/*
 * Stand-in screens until real screenshots exist (set `preview` in content/projects.ts).
 * Drawn from divs in the project's accent, so each project looks like its own product
 * instead of a grey "no image" box. Purely decorative → aria-hidden.
 */

const BARS = [38, 62, 48, 80, 56, 92, 70];

/** A phone: status bar, title, hero card, list, tab bar. */
export function PhoneMock({ project: p, className }: { project: Project; className?: string }) {
  const a = ACCENT[p.accent];
  return (
    <div aria-hidden className={cn("aspect-[9/19] rounded-[2rem] border border-metal-hi bg-void p-1.5 shadow-[0_30px_80px_-30px_black]", className)}>
      <div className="relative flex h-full flex-col overflow-hidden rounded-[1.6rem] bg-void-2">
        <div className="absolute left-1/2 top-1.5 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />
        <div className="flex justify-between px-4 pt-2 font-mono text-[7px] text-mute"><span>9:41</span><span>●●●</span></div>
        <div className="px-3 pt-4">
          <p className="text-[8px] text-mute">Good morning</p>
          <p className="font-display text-sm font-bold leading-tight">{p.name}</p>
        </div>
        <div className={cn("mx-3 mt-3 rounded-xl p-3", a.soft)}>
          <div className={cn("h-1.5 w-10 rounded-full", a.bg)} />
          <div className="mt-2 flex items-end gap-1">
            {BARS.slice(0, 6).map((h, i) => <span key={i} className={cn("w-full rounded-sm", a.bg)} style={{ height: h / 4, opacity: 0.35 + i * 0.1 }} />)}
          </div>
        </div>
        <div className="mt-3 space-y-2 px-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-2 rounded-lg bg-panel p-2">
              <span className={cn("h-5 w-5 rounded-md", i === 0 ? a.bg : "bg-line")} />
              <div className="flex-1 space-y-1"><div className="h-1 w-3/4 rounded bg-text/30" /><div className="h-1 w-1/2 rounded bg-text/15" /></div>
            </div>
          ))}
        </div>
        <div className="mt-auto flex justify-around border-t border-line px-3 py-2.5">
          {[0, 1, 2, 3].map((i) => <span key={i} className={cn("h-1.5 w-1.5 rounded-full", i === 0 ? a.bg : "bg-mute/40")} />)}
        </div>
      </div>
    </div>
  );
}

/** A web dashboard: sidebar, KPI tiles, chart, table. */
export function BrowserMock({ project: p, className }: { project: Project; className?: string }) {
  const a = ACCENT[p.accent];
  return (
    <div aria-hidden className={cn("overflow-hidden rounded-xl border border-line bg-void-2 shadow-[0_30px_80px_-30px_black]", className)}>
      <div className="flex items-center gap-1.5 border-b border-line bg-panel px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-primary" /><span className="h-2 w-2 rounded-full bg-primary-soft" /><span className="h-2 w-2 rounded-full bg-accent-soft" />
        <span className="ml-3 flex-1 truncate rounded bg-void px-2 py-0.5 font-mono text-[8px] text-mute">{p.id}.app</span>
      </div>
      <div className="grid grid-cols-[22%_1fr]">
        <div className="space-y-2 border-r border-line p-3">
          <p className={cn("truncate font-display text-[10px] font-bold", a.text)}>{p.name}</p>
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className={cn("h-1.5 rounded", i === 1 ? a.bg : "bg-text/15")} style={{ width: `${90 - i * 9}%` }} />)}
        </div>
        <div className="space-y-3 p-3">
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-md bg-panel p-2">
                <div className="h-1 w-1/2 rounded bg-text/20" />
                <div className={cn("mt-1.5 h-2.5 w-2/3 rounded", i === 0 ? a.bg : "bg-text/40")} />
              </div>
            ))}
          </div>
          <div className="flex h-16 items-end gap-1.5 rounded-md bg-panel p-2">
            {BARS.map((h, i) => <span key={i} className={cn("w-full rounded-sm", i === 5 ? a.bg : "bg-accent-soft/40")} style={{ height: `${h}%` }} />)}
          </div>
          <div className="space-y-1.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-line" />
                <div className="h-1 flex-1 rounded bg-text/15" />
                <span className={cn("h-2 w-8 rounded-full", i === 0 ? a.soft : "bg-line")} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
