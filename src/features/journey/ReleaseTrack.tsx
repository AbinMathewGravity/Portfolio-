import { AnimatePresence, m, useInView } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { journey } from "@/content/journey";
import { ACCENT } from "@/shared/theme";
import { ReleaseNotes } from "./ReleaseNotes";
import { HOVER_FILL } from "@/shared/ui/fx";

const AUTOPLAY_MS = 6000;

/* ---------- level-up path: release track + detail ---------- */
export function ReleaseTrack() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-120px 0px" });
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const last = journey.length - 1;

  // Autoplay through releases while visible, until the visitor picks one.
  const playing = auto && inView && !hover;
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setActive((i) => (i >= last ? last : i + 1)), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [playing, active, last]);
  useEffect(() => { if (active === last) setAuto(false); }, [active, last]);

  const pick = useCallback((i: number) => { setAuto(false); setActive(i); }, []);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); pick(Math.min(active + 1, last)); }
    if (e.key === "ArrowLeft") { e.preventDefault(); pick(Math.max(active - 1, 0)); }
  };

  // Keep active release visible in the scrollable track (phones). Scrolls the track only, never the page.
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current;
    const btn = el?.querySelectorAll<HTMLElement>("[role=tab]")[active];
    if (!el || !btn || el.scrollWidth <= el.clientWidth) return;
    el.scrollTo({ left: btn.offsetLeft - el.clientWidth / 2 + btn.offsetWidth / 2, behavior: "smooth" });
  }, [active]);

  const ch = journey[active];
  const fill = (active / last) * 100;

  return (
    <div ref={ref} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} className="glass overflow-hidden rounded-2xl">
      {/* track */}
      <div ref={track} role="tablist" aria-label="Journey releases" onKeyDown={onKey} className="relative overflow-x-auto px-6 pb-6 pt-8">
        <div className="relative min-w-[720px]">
          <div className="absolute left-[6%] right-[6%] top-[18px] h-[3px] rounded-full bg-line" />
          <m.div
            className="absolute left-[6%] top-[18px] h-[3px] rounded-full bg-gradient-to-r from-accent via-accent-soft to-primary"
            animate={{ width: `${fill * 0.88}%` }}
            transition={{ type: "spring", stiffness: 80, damping: 20 }}
          />
          <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${journey.length}, 1fr)` }}>
            {journey.map((c, i) => {
              const a = ACCENT[c.accent];
              const on = i === active;
              const done = i < active;
              return (
                <li key={c.version} className="flex flex-col items-center text-center">
                  <button
                    role="tab"
                    aria-selected={on}
                    tabIndex={on ? 0 : -1}
                    onClick={() => pick(i)}
                    className="group flex flex-col items-center outline-none"
                  >
                    <span
                      className={`relative grid h-10 w-10 place-items-center rounded-full border-2 font-mono text-[11px] font-bold transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-primary-soft ${
                        on ? `${a.bg} border-transparent text-void shadow-[0_0_24px_4px] ${a.glow} scale-110` : done ? `${a.border} bg-panel ${a.text}` : "border-line bg-void-2 text-mute group-hover:border-mute"
                      }`}
                    >
                      {done ? "✓" : c.version.replace("v", "")}
                      {c.current && <span className="absolute -right-1 -top-1 h-3 w-3 animate-pulse rounded-full border-2 border-void bg-primary" />}
                    </span>
                    <span className={`mt-3 font-mono text-[11px] ${on ? a.text : "text-mute"}`}>{c.version} · {c.when}</span>
                    <span className={`mt-0.5 max-w-[130px] text-xs leading-tight transition-colors ${on ? "text-text" : "text-mute group-hover:text-text/80"}`}>{c.title}</span>
                  </button>
                  {/* autoplay timer under the active node */}
                  <span className="mt-2 h-0.5 w-12 overflow-hidden rounded-full bg-line">
                    {on && playing && <span key={active} className={`block h-full ${a.bg} release-timer`} style={{ animationDuration: `${AUTOPLAY_MS}ms` }} />}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* release notes */}
      <div className="border-t border-line bg-code">
        <AnimatePresence mode="wait">
          <ReleaseNotes key={ch.version} ch={ch} />
        </AnimatePresence>
        <div className="flex items-center justify-between border-t border-line px-6 py-3 font-mono text-[11px] text-mute">
          <button onClick={() => pick(Math.max(active - 1, 0))} disabled={active === 0} className={`${HOVER_FILL} rounded px-2 py-1 hover:text-text disabled:opacity-30`}>← prev</button>
          <span className="hidden sm:inline">{auto ? "auto-playing · click a release to take over" : "← → keys work too"}</span>
          {active < last ? (
            <button onClick={() => pick(active + 1)} className={`${HOVER_FILL} rounded px-2 py-1 hover:text-text`}>next →</button>
          ) : (
            <a href="#contact" className="text-primary hover:underline">v4.0 — your team? →</a>
          )}
        </div>
      </div>
    </div>
  );
}

