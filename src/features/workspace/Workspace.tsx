import { useScrollProgress } from "@/shared/hooks/useScrollProgress";
import { animate, m, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Laptop } from "@/features/laptop/Laptop";
import { Starfield } from "@/features/scene/Starfield";
import { LightBeams } from "@/features/scene/LightBeams";
import { Shards } from "@/features/scene/Shards";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { profile } from "@/content/profile";
import { LaptopScreen } from "./LaptopScreen";
import { projects } from "@/content/projects";
import { yearsSince } from "@/shared/lib/time";
import { PulseDot } from "@/shared/ui/PulseDot";
import { tone } from "@/shared/theme";
import { HOVER_FILL, Magnetic } from "@/shared/ui/fx";

const LID_OPEN = 8; // leans back a little, like a real open lid
const LID_CLOSED = -88;

// Cinematic hero: dark scene, floating 3D laptop, lid opens after boot,
// mouse = parallax, scroll = laptop levels out and zooms toward the screen.
export function Workspace({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const fine = useMediaQuery("(pointer: fine)");

  const p = useScrollProgress(ref, "leave");

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 50, damping: 18 });
  const smy = useSpring(my, { stiffness: 50, damping: 18 });

  useEffect(() => {
    if (!fine || reduce) return;
    const on = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, [fine, reduce, mx, my]);

  // Lid opens once boot screen is gone, then screen powers on.
  const lid = useMotionValue(reduce ? LID_OPEN : LID_CLOSED);
  const [powered, setPowered] = useState(Boolean(reduce));
  useEffect(() => {
    if (!ready || powered) return;
    const c = animate(lid, LID_OPEN, { type: "spring", stiffness: 38, damping: 11, delay: 0.25 });
    const t = window.setTimeout(() => setPowered(true), 1100);
    return () => { c.stop(); clearTimeout(t); };
  }, [ready, powered, lid]);

  // phones get a gentler tilt so the laptop stays fully on screen
  const narrow = useMediaQuery("(max-width: 640px)");
  const baseX = narrow ? -10 : -13;
  const baseY = narrow ? -8 : -20;
  const rotateX = useTransform([p, smy], ([pv, m]: number[]) => (baseX - m * 6) * (1 - pv));
  const rotateY = useTransform([p, smx], ([pv, m]: number[]) => (baseY + m * 12) * (1 - pv));
  // leaving the hero: laptop levels out and drifts up a little (parallax), scene dims. No zoom.
  const lift = useTransform(p, [0, 1], [0, -120]);
  const sceneFade = useTransform(p, [0, 1], [1, 0.25]);
  const captionFade = useTransform(p, [0, 0.35], [1, 0]);
  const glowX = useTransform(smx, (v) => v * 30);

  // Entrance (CSS .enter in global.css): hidden while the boot screen runs, then flows in 0→3.
  const block = ready ? "enter" : "enter-wait";
  const rise = `${block} inline-block`;
  const at = (i: number) => ({ "--i": i }) as React.CSSProperties;
  const facts: [string, string][] = [
    [`${yearsSince()}+ yrs`, "shipping React"],
    [`${projects.length}`, "products built"],
    [`${profile.platforms.length}`, profile.platforms.join(" · ").toLowerCase().replace("ios", "iOS")],
  ];

  return (
    <section ref={ref} id="top" className={`relative ${inView ? "" : "paused"}`}>
      <div className="relative h-svh min-h-[600px] overflow-hidden bg-[radial-gradient(ellipse_at_70%_40%,var(--color-hero-top)_0%,var(--color-void)_62%)]">
        {/* soft bottom fade so the hero melts into the next section */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-40 bg-gradient-to-b from-transparent to-void" />
        <m.div style={{ opacity: sceneFade }} className="absolute inset-0">
          <Starfield />
          <LightBeams />
          <div className="absolute inset-x-0 bottom-0 h-[34%]" style={{ background: `radial-gradient(ellipse 55% 70% at 72% 0%, ${tone("primary", 14)}, transparent 70%)` }} />
          <div className="absolute inset-x-0 bottom-[34%] h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
          <Shards mx={smx} my={smy} layer="back" />
        </m.div>

        {/* front shards sit under the text so they never cover words or buttons */}
        <Shards mx={smx} my={smy} layer="front" />

        <div className="relative z-20 mx-auto grid h-full max-w-7xl grid-rows-[auto_auto] content-center gap-6 px-5 pt-16 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:grid-rows-1 md:items-center md:gap-4 md:px-8 md:pt-10">
          {/* ---------- left: the pitch ---------- */}
          <m.div style={{ opacity: captionFade }} className="order-1 max-w-2xl">
            <p className={`${block} inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-3 py-1 font-mono text-[11px] text-primary`} style={at(0)}>
              <PulseDot /> {profile.availability}
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.5rem,6.4vw,5.75rem)] font-bold leading-[0.95] tracking-[-0.035em]">
              <span className="sr-only">{profile.name}, {profile.role}. </span>
              <span aria-hidden className={`${block} block`} style={at(1)}>Web &amp; mobile</span>
              <span aria-hidden className={`${block} block`} style={at(2)}>apps that</span>
              <span aria-hidden className={`${block} block`} style={at(3)}>
                <span className="text-primary">ship</span>
                <span className="text-accent-text">.</span>
                <span className="ml-2 inline-block h-[0.72em] w-[0.38em] translate-y-[0.06em] animate-pulse bg-primary align-baseline" />
              </span>
            </h1>

            <p className={`${block} mt-5 max-w-lg text-base text-mute md:text-lg`} style={at(4)}>
              I'm <span className="font-semibold text-text">{profile.name}</span>, a React &amp; React Native engineer in {profile.location.split(",")[0]}.
              I ship TypeScript apps to Android, iOS and the web — and write the .NET APIs behind them.
            </p>

            <div className={`${block} mt-7 flex flex-wrap items-center gap-3`} style={at(5)}>
              <Magnetic strength={0.3}>
                <a href="#projects" className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-void shadow-[0_10px_40px_-10px] shadow-primary/60 transition hover:bg-primary-soft">
                  View my work <span className="transition group-hover:translate-x-1">→</span>
                </a>
              </Magnetic>
              <a href="#contact" className={`${HOVER_FILL} rounded-full border border-line bg-panel/60 px-6 py-3 font-semibold backdrop-blur`}>Let's talk</a>
              <a href="#terminal" className="px-2 py-3 font-mono text-xs text-mute transition hover:text-primary">&gt;_ open terminal</a>
            </div>

            <dl className={`${block} mt-9 hidden max-w-lg grid-cols-3 divide-x divide-line border-t border-line pt-5 sm:grid`} style={at(6)}>
              {facts.map(([v, k]) => (
                <div key={k} className="px-4 first:pl-0">
                  <dt className="font-mono text-[11px] text-mute">{k}</dt>
                  <dd className="font-display text-xl font-bold md:text-2xl">{v}</dd>
                </div>
              ))}
            </dl>
          </m.div>

          {/* ---------- right: the machine ---------- */}
          <div className={`order-2 relative ${block}`} style={at(2)}>
            {/* halo behind the laptop: cobalt glow + a slow orbit with a lime satellite */}
            <div aria-hidden className="pointer-events-none absolute left-1/2 top-[42%] aspect-square w-[120%] -translate-x-1/2 -translate-y-1/2">
              <div className="absolute inset-[18%] rounded-full" style={{ background: `radial-gradient(circle, ${tone("accent", 38)}, transparent 68%)` }} />
              <div className="orbit absolute inset-[8%] rounded-full border border-accent-soft/15">
                <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_14px_4px] shadow-primary/60" />
              </div>
              <div className="orbit-counter absolute inset-[22%] rounded-full border border-dashed border-line/70">
                <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-tertiary" />
              </div>
            </div>
            <m.div style={{ y: lift }} className="float-bob relative will-change-transform">
              <m.div aria-hidden style={{ x: glowX }} className="absolute left-1/2 top-[88%] h-20 w-[60%] -translate-x-1/2 rounded-[50%]">
                <div className="h-full w-full rounded-[50%]" style={{ background: "radial-gradient(ellipse, rgb(0 0 0 / 0.85), transparent 70%)" }} />
              </m.div>
              <Laptop lid={lid} rotateX={rotateX} rotateY={rotateY} className="w-[min(78vw,46vh,560px)] md:w-[min(46vw,70vh,720px)]">
                <LaptopScreen powered={powered} />
              </Laptop>
            </m.div>
          </div>
        </div>

        <m.div style={{ opacity: captionFade }} className="absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 text-center font-mono text-[11px] text-mute sm:block">
          <span className={rise} style={at(7)}>{fine && <span>move your mouse · </span>}scroll <span className="inline-block animate-bounce text-primary">↓</span></span>
        </m.div>
      </div>
    </section>
  );
}
