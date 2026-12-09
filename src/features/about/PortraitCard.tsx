import { AnimatePresence, m } from "motion/react";
import { useTilt } from "@/shared/hooks/useTilt";
import { useState } from "react";
import { experience, profile } from "@/content/profile";
import { reveal } from "@/shared/lib/motion";
import { monthLabel } from "@/shared/lib/time";
import { PulseDot } from "@/shared/ui/PulseDot";
import { PHOTO } from "@/shared/lib/asset";

/* ---------- portrait: dev-style photo card ---------- */
const BADGES = [
  { t: "React", c: "border-blue/60 text-blue-glow", pos: "left-2 sm:-left-3 top-[30%]", d: "0s" },
  { t: "TypeScript", c: "border-orange/60 text-orange", pos: "right-2 sm:-right-3 top-[14%]", d: "-2s" },
  { t: ".NET", c: "border-purple/60 text-purple", pos: "right-2 sm:-right-2 top-[48%]", d: "-4s" },
];

export function PortraitCard() {
  const job = experience[0];
  const tilt = useTilt(6);
  const [open, setOpen] = useState(false);

  return (
    <m.div {...reveal(1)} className="relative md:col-span-2 md:row-span-2" style={{ perspective: 1000 }}>
      <m.figure
        onPointerMove={tilt.onPointerMove}
        onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
        onPointerLeave={() => { tilt.reset(); setOpen(false); }}
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        tabIndex={0}
        aria-label={`${profile.name} — show intro`}
        style={tilt.style}
        className="glow-border group relative h-full min-h-[460px] cursor-pointer rounded-2xl p-px outline-none md:min-h-0"
      >
        <div className="relative h-full overflow-hidden rounded-2xl bg-void-2">
          {/* photo */}
          <img
            src={PHOTO.portrait}
            alt={profile.name}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[50%_6%]"
            style={{ filter: "brightness(1.08) contrast(1.05) saturate(0.95)" }}
          />

          {/* cool/warm grade, dark fade, pixel dots */}
          <div className="absolute inset-0 mix-blend-overlay" style={{ background: "linear-gradient(150deg, color-mix(in oklab, var(--color-blue) 35%, transparent), transparent 40%, transparent 65%, color-mix(in oklab, var(--color-orange) 35%, transparent))" }} />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-void via-void/60 to-transparent" />
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(color-mix(in_oklab,var(--color-text)_50%,transparent)_1px,transparent_1px)] [background-size:4px_4px] [mask-image:linear-gradient(to_top,black,transparent_35%)]" />
          <div className="scanline pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-blue-glow/15 to-transparent" />

          {/* devtools-style top bar */}
          <div className="absolute inset-x-0 top-0 flex items-center gap-2 border-b border-white/10 bg-void/60 px-3 py-2 font-mono text-[10px] text-mute">
            <span className="h-2 w-2 rounded-full bg-orange" />
            <span className="h-2 w-2 rounded-full bg-yellow" />
            <span className="h-2 w-2 rounded-full bg-blue" />
            <span className="ml-2 min-w-0 truncate">Components ▸ <span className="text-text">&lt;Developer /&gt;</span></span>
            <span className="ml-auto flex shrink-0 items-center gap-1.5 whitespace-nowrap text-orange">
              <span className="hidden text-mute md:inline">{open ? "" : "hover me ·"}</span>
              <span className="text-mute md:hidden">{open ? "" : "tap me ·"}</span>
              <PulseDot size={1.5} />
              live
            </span>
          </div>

          {/* speech bubble */}
          <AnimatePresence>
            {open && (
              <m.div
                initial={{ opacity: 0, y: 8, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
                className="absolute left-4 top-12 origin-bottom-left rounded-2xl rounded-bl-sm bg-orange px-3.5 py-2 text-sm font-semibold text-void shadow-lg"
              >
                Hi, I'm Abin! 👋
              </m.div>
            )}
          </AnimatePresence>

          {/* bottom: JSX tag by default, quick intro when open */}
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <m.figcaption
                key="intro"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-x-3 bottom-3 rounded-xl border border-white/10 bg-void/90 p-3.5 text-[13px]"
              >
                <p className="leading-snug text-text">I build web and mobile apps people actually use.</p>
                <ul className="mt-2.5 space-y-1 font-mono text-[11px] text-mute">
                  <li><span className="text-orange">▸</span> {profile.role}</li>
                  <li><span className="text-blue-glow">▸</span> Now at {job.company}, since {monthLabel(job.start)}</li>
                  <li><span className="text-purple">▸</span> {profile.availability}</li>
                </ul>
                <a
                  href="#contact"
                  onClick={(e) => e.stopPropagation()}
                  className="mt-3 inline-flex items-center gap-1 rounded-full bg-orange px-3 py-1 text-xs font-semibold text-void"
                >
                  Say hello →
                </a>
              </m.figcaption>
            ) : (
              <m.figcaption
                key="jsx"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-x-3 bottom-3 rounded-xl border border-white/10 bg-void/80 px-3.5 py-2.5 font-mono text-[11px] leading-5"
              >
                <p>
                  <span className="text-mute">&lt;</span><span className="text-blue-glow">Developer</span>{" "}
                  <span className="text-purple">name</span>=<span className="text-orange">"{profile.name}"</span>
                </p>
                <p className="pl-3">
                  <span className="text-purple">stack</span>={"{["}<span className="text-yellow">"React"</span>, <span className="text-yellow">"RN"</span>, <span className="text-yellow">".NET"</span>{"]}"}{" "}
                  <span className="text-mute">/&gt;</span><span className="ml-1 inline-block h-3 w-1.5 animate-pulse bg-yellow align-middle" />
                </p>
              </m.figcaption>
            )}
          </AnimatePresence>
        </div>

        {/* floating tech badges, pop out in 3D */}
        {BADGES.map((b) => (
          <span
            key={b.t}
            className={`float-bob absolute ${b.pos} rounded-full border bg-panel/95 px-2.5 py-1 font-mono text-[11px] shadow-[0_8px_24px_-8px_rgb(0_0_0/0.8)] ${b.c}`}
            style={{ animationDelay: b.d, transform: "translateZ(40px)" }}
          >
            {b.t}
          </span>
        ))}
      </m.figure>
    </m.div>
  );
}
