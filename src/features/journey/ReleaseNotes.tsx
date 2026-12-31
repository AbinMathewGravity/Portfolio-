import { m } from "motion/react";
import type { Chapter } from "@/content/journey";
import { listItem } from "@/shared/lib/motion";
import { ACCENT } from "@/shared/theme";

export function ReleaseNotes({ ch }: { ch: Chapter }) {
  const a = ACCENT[ch.accent];
  return (
    <m.div
      role="tabpanel"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="grid gap-6 p-6 md:grid-cols-12 md:p-8"
    >
      <div className="md:col-span-4">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className={`rounded-md px-2 py-0.5 font-bold text-void ${a.bg}`}>{ch.version}</span>
          <span className="text-mute">"{ch.codename}"</span>
          {ch.current && <span className="rounded-full border border-primary/50 px-2 py-0.5 text-primary">latest</span>}
        </div>
        <h3 className="mt-3 text-2xl font-bold md:text-3xl">{ch.title}</h3>
        <p className={`mt-1 font-mono text-xs ${a.text}`}>{ch.when}</p>
        <p className="mt-3 text-sm leading-relaxed text-mute">{ch.summary}</p>
      </div>

      <div className="space-y-5 font-mono text-[13px] md:col-span-5">
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-widest text-mute">## added</p>
          <ul className="space-y-1.5">
            {ch.added.map((t, i) => (
              <m.li key={t} {...listItem(i)} className="flex gap-2 text-text/85"><span className="text-accent-text">+</span>{t}</m.li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-widest text-mute">## shipped</p>
          <ul className="space-y-1.5">
            {ch.shipped.map((t, i) => (
              <m.li key={t} {...listItem(i + ch.added.length)} className="flex gap-2 text-text/85"><span className="text-primary">▸</span>{t}</m.li>
            ))}
          </ul>
        </div>
      </div>

      <div className="md:col-span-3">
        <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-mute">## stack unlocked</p>
        <div className="flex flex-wrap gap-1.5">
          {ch.stack.map((s, i) => (
            <m.span
              key={s}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 18, delay: 0.25 + i * 0.05 }}
              className={`rounded-md border px-2 py-1 font-mono text-[11px] ${a.border} ${a.soft} ${a.text}`}
            >
              {s}
            </m.span>
          ))}
        </div>
      </div>
    </m.div>
  );
}
