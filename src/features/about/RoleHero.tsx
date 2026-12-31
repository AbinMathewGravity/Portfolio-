import { AnimatePresence, m } from "motion/react";
import { useState } from "react";
import type { Job } from "@/content/types";
import { profile } from "@/content/profile";
import { EASE_OUT, reveal } from "@/shared/lib/motion";
import { durationSince, monthLabel } from "@/shared/lib/time";
import { PHOTO } from "@/shared/lib/asset";
import { ACCENT, ACCENT_CYCLE } from "@/shared/theme";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui/Icon";
import { PulseDot } from "@/shared/ui/PulseDot";
import { Magnetic, SPOTLIGHT, spotlight } from "@/shared/ui/fx";

const BADGES = [
  { t: "React", c: "border-accent-soft/60 text-accent-text", pos: "left-[10%] top-[22%]", d: "0s" },
  { t: "TypeScript", c: "border-primary/60 text-primary", pos: "right-[8%] top-[14%]", d: "-2s" },
  { t: ".NET", c: "border-tertiary/60 text-tertiary-soft", pos: "right-[6%] top-[50%]", d: "-4s" },
];

/**
 * "Where I work" as ONE scene (like a film poster): the story on the left,
 * me on the right melting into the same background — not two separate boxes.
 */
export function RoleHero({ job }: { job: Job }) {
  const current = /present/i.test(job.period);
  const wins = job.impact.slice(0, 3);
  const [hi, setHi] = useState(false);

  return (
    <m.article
      {...reveal(0)}
      {...spotlight}
      className={cn(SPOTLIGHT, "relative overflow-hidden rounded-3xl border border-line bg-card md:col-span-6")}
    >
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-0 -z-10 opacity-15 [mask-image:radial-gradient(ellipse_at_left,black,transparent_70%)]" />

      {/* ---------- me (right on desktop, top on phones) ---------- */}
      <figure
        onPointerEnter={(e) => e.pointerType === "mouse" && setHi(true)}
        onPointerLeave={() => setHi(false)}
        onClick={() => setHi((v) => !v)}
        className="relative h-72 sm:h-80 md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[40%]"
      >
        {/* me, background removed — sits straight on the card */}
        <img
          src={PHOTO.cutout}
          alt={profile.name}
          loading="lazy"
          decoding="async"
          onLoad={(e) => e.currentTarget.classList.add("opacity-100", "translate-y-0")}
          className="absolute bottom-0 left-1/2 h-[94%] w-auto max-w-none -translate-x-1/2 translate-y-4 object-contain object-bottom opacity-0 transition duration-700 [mask-image:linear-gradient(to_top,transparent,black_18%),linear-gradient(to_left,transparent,black_16%)] [mask-composite:intersect]"
          style={{ filter: "saturate(0.95) contrast(1.04)" }}
        />

        {BADGES.map((b) => (
          <span key={b.t} className={`float-bob absolute ${b.pos} rounded-full border bg-panel/90 px-2.5 py-1 font-mono text-[11px] shadow-[0_8px_24px_-8px_rgb(0_0_0/0.8)] backdrop-blur ${b.c}`} style={{ animationDelay: b.d }}>
            {b.t}
          </span>
        ))}

        <AnimatePresence>
          {hi && (
            <m.span
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
              className="absolute left-[14%] top-[36%] origin-bottom-left rounded-2xl rounded-bl-sm bg-primary px-3.5 py-2 text-sm font-semibold text-void shadow-lg"
            >
              Hi, I'm {profile.name.split(" ")[0]}! 👋
            </m.span>
          )}
        </AnimatePresence>

        <figcaption className="absolute bottom-4 right-4 hidden rounded-xl border border-white/10 bg-void/75 px-3.5 py-2.5 font-mono text-[11px] leading-5 backdrop-blur md:block">
          <span className="text-mute">&lt;</span><span className="text-accent-text">Developer</span> <span className="text-accent-soft">name</span>=<span className="text-primary">"{profile.name}"</span>{" "}
          <span className="text-mute">/&gt;</span><span className="ml-1 inline-block h-3 w-1.5 animate-pulse bg-primary-soft align-middle" />
        </figcaption>
      </figure>

      {/* ---------- the story ---------- */}
      <div className="relative p-6 sm:p-8 md:w-[62%] md:p-9">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-accent-soft to-accent font-display text-lg font-bold shadow-[0_8px_30px_-8px] shadow-accent">
            {job.company[0]}
          </span>
          <div>
            <p className="text-lg font-semibold leading-tight">{job.company}</p>
            <p className="font-mono text-xs text-mute">{job.place}</p>
          </div>
          {current && (
            <span className="flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-[11px] text-primary sm:ml-3">
              <PulseDot /> currently here
            </span>
          )}
        </div>

        <h3 className="mt-6 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-bold leading-[1] tracking-[-0.03em]">
          {job.title.replace(/\s*\(.*\)/, "")}
          <span className="block text-primary">{job.title.match(/\((.*)\)/)?.[1] ?? ""}</span>
        </h3>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-mute md:text-[15px]">{profile.summary}</p>

        {/* three wins — open rows, no boxes */}
        <ul className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
          {wins.map((w, i) => {
            const a = ACCENT[ACCENT_CYCLE[i % ACCENT_CYCLE.length]];
            return (
              <li key={w.title}>
                <span className={cn("flex items-center gap-2 text-sm font-semibold", a.text)}><Icon name={w.icon} size={15} /> <span className="text-text">{w.title}</span></span>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-mute">{w.text}</p>
              </li>
            );
          })}
        </ul>

        <Tenure start={job.start} current={current} period={job.period} />

        <div className="mt-1 flex flex-wrap items-center gap-4">
          <Magnetic strength={0.3}>
            <a href="#contact" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-void shadow-[0_10px_40px_-10px] shadow-primary/60 transition hover:bg-primary-soft">
              Work with me →
            </a>
          </Magnetic>
          <span className="font-mono text-[11px] text-mute">{profile.availability}</span>
        </div>
      </div>
    </m.article>
  );
}

/** Timeline bar from the join month to today, with a tick for each new year. */
function Tenure({ start, current, period }: { start: string; current: boolean; period: string }) {
  const [y, mo] = start.split("-").map(Number);
  const from = new Date(y, mo - 1, 1).getTime();
  const now = Date.now();
  const ticks: { label: string; at: number }[] = [];
  for (let yr = y + 1; new Date(yr, 0, 1).getTime() < now; yr++) {
    ticks.push({ label: String(yr), at: (new Date(yr, 0, 1).getTime() - from) / (now - from) });
  }

  return (
    <div className="mt-5 border-t border-line pt-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-display text-2xl font-bold">{current ? durationSince(start) : period}</p>
          <p className="font-mono text-[11px] text-mute">{current ? "and counting" : "total"}</p>
        </div>
        <p className="text-right font-mono text-[11px] text-mute">
          {monthLabel(start)} → <span className="text-primary">{current ? "now" : period.split("–")[1]?.trim()}</span>
        </p>
      </div>

      <div className="relative mt-4 h-1.5 rounded-full bg-line" aria-hidden>
        <m.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, delay: 0.3, ease: EASE_OUT }}
          className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-accent via-accent-soft to-primary"
        />
        {current && <span className="absolute -right-1 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_12px_3px] shadow-primary/60" />}
        {ticks.map((t) => (
          <span key={t.label} className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-text/40" style={{ left: `${t.at * 100}%` }}>
            <span className="absolute left-1/2 top-4 -translate-x-1/2 font-mono text-[10px] text-mute">{t.label}</span>
          </span>
        ))}
      </div>
      <div className="h-4" />
    </div>
  );
}
