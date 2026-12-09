import { animate, m, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Laptop } from "@/features/laptop/Laptop";
import { Starfield } from "@/features/scene/Starfield";
import { LightBeams } from "@/features/scene/LightBeams";
import { Shards } from "@/features/scene/Shards";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { profile } from "@/content/profile";
import { LaptopScreen } from "./LaptopScreen";
import { PHOTO } from "@/shared/lib/asset";

const LID_OPEN = 8; // leans back a little, like a real open lid
const LID_CLOSED = -88;

// Cinematic hero: dark scene, floating 3D laptop, lid opens after boot,
// mouse = parallax, scroll = laptop levels out and zooms toward the screen.
export function Workspace({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const fine = useMediaQuery("(pointer: fine)");

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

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
  const scale = useTransform(p, [0, 1], [1, 1.55]);
  const lift = useTransform(p, [0, 1], [0, 60]);
  const sceneFade = useTransform(p, [0, 0.7], [1, 0.15]);
  const captionFade = useTransform(p, [0, 0.2], [1, 0]);
  const glowX = useTransform(smx, (v) => v * 30);

  return (
    <section ref={ref} id="top" className={`relative h-[230vh] ${inView ? "" : "paused"}`}>
      <h1 className="sr-only">{profile.name} — {profile.role}</h1>
      <div className="sticky top-0 h-svh overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,var(--color-hero-top)_0%,var(--color-void)_60%)]">
        <m.div style={{ opacity: sceneFade }} className="absolute inset-0">
          <Starfield />
          <LightBeams />
          {/* warm floor + horizon */}
          <div className="absolute inset-x-0 bottom-0 h-[38%]" style={{ background: "radial-gradient(ellipse 60% 70% at 50% 0%, color-mix(in oklab, var(--color-orange) 16%, transparent), transparent 70%)" }} />
          <div className="absolute inset-x-0 bottom-[38%] h-px bg-gradient-to-r from-transparent via-orange/25 to-transparent" />
          <Shards mx={smx} my={smy} layer="back" />
        </m.div>

        <m.p
          style={{ opacity: captionFade }}
          className="absolute inset-x-4 top-[7%] z-10 text-center font-mono text-[10px] tracking-[0.2em] text-mute sm:text-[11px] sm:tracking-[0.3em] md:text-xs"
        >
          ABIN MATHEW <span className="text-orange">//</span> REACT · REACT NATIVE
        </m.p>

        <div className="absolute inset-0 z-10 flex items-center justify-center pb-[52vh] md:pb-[26vh]">
          <m.div style={{ scale, y: lift }} className="float-bob w-full will-change-transform">
            {/* ground shadow + screen light spill */}
            <m.div
              aria-hidden
              style={{ x: glowX }}
              className="absolute left-1/2 top-[88%] h-24 w-[60%] -translate-x-1/2 rounded-[50%]"
            >
              <div className="h-full w-full rounded-[50%]" style={{ background: "radial-gradient(ellipse, rgb(0 0 0 / 0.85), transparent 70%)" }} />
            </m.div>
            <Laptop lid={lid} rotateX={rotateX} rotateY={rotateY}>
              <LaptopScreen powered={powered} />
            </Laptop>
          </m.div>
        </div>

        <Shards mx={smx} my={smy} layer="front" />

        {/* phones: laptop text is tiny, so give a clear readable card */}
        <m.div style={{ opacity: captionFade }} className="absolute inset-x-4 bottom-16 z-20 rounded-2xl border border-line bg-panel/90 p-5 md:hidden">
          <div className="flex items-center gap-3">
            <img src={PHOTO.avatar} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover ring-2 ring-orange" />
            <div>
              <p className="font-mono text-xs text-mute">Hello, I'm</p>
              <p className="text-3xl font-bold leading-tight">{profile.name}<span className="text-orange">.</span></p>
            </div>
          </div>
          <p className="mt-1 inline-block rounded bg-blue px-2 py-0.5 font-mono text-[11px] text-white">{profile.role}</p>
          <p className="mt-3 text-sm text-mute">{profile.tagline}</p>
          <div className="mt-4 flex gap-2 text-sm">
            <a href="#projects" className="rounded-full bg-orange px-4 py-2 font-semibold text-void">View projects</a>
            <a href="#terminal" className="rounded-full border border-line px-4 py-2 font-mono">&gt;_ terminal</a>
          </div>
        </m.div>

        <m.div style={{ opacity: captionFade }} className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 text-center font-mono text-[11px] text-mute">
          {fine && <span>move your mouse · </span>}scroll <span className="inline-block animate-bounce text-orange">↓</span>
        </m.div>
      </div>
    </section>
  );
}
