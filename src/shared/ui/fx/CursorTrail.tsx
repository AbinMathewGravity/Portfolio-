import { useEffect, useRef } from "react";
import { cssVarName, type ColorToken } from "@/shared/theme";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";

/**
 * Cursor comet: a short tapered tail (cobalt → acid lime at the head) plus tiny
 * 4-point sparkles that fall off it. Click = small sparkle burst.
 *
 * Perf: one fixed canvas, pointer-events none, DPR ≤ 2, and the loop SLEEPS
 * when nothing is moving (zero cost while idle). Mouse only; off for reduced motion.
 */
const TAIL_MS = 180;      // how long the tail lasts
const SPARK_EVERY = 16;   // px of movement per sparkle
const MAX_SPARKS = 80;

type Pt = { x: number; y: number; t: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: string; spin: number };

const read = (t: ColorToken) => getComputedStyle(document.documentElement).getPropertyValue(cssVarName(t)).trim();

export function CursorTrail() {
  const fine = useMediaQuery("(pointer: fine)");
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !fine || reduce) return;

    const head = read("primary") || "#b6ff00";
    const tail = read("accent") || "#1f4fff";
    const sparkColors = [read("primary"), read("primarySoft"), read("accentText"), read("tertiarySoft")].filter(Boolean);

    let w = 0, h = 0, dpr = 1;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    };
    size();
    window.addEventListener("resize", size, { passive: true });

    const pts: Pt[] = [];
    const sparks: Spark[] = [];
    let travelled = 0, raf = 0, running = false, last = performance.now();

    const spawn = (x: number, y: number, speed = 0.6) => {
      if (sparks.length >= MAX_SPARKS) sparks.shift();
      const a = Math.random() * Math.PI * 2, v = (0.2 + Math.random()) * speed;
      const max = 500 + Math.random() * 450;
      sparks.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 0.15, life: max, max,
        size: 3 + Math.random() * 3.5, spin: Math.random() * Math.PI,
        color: sparkColors[(Math.random() * sparkColors.length) | 0],
      });
    };

    const star = (x: number, y: number, r: number, rot: number) => {
      // 4-point sparkle: two thin diamonds
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.28, Math.sin(a + Math.PI / 4) * r * 0.28);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    };

    const draw = (now: number) => {
      const dt = Math.min(48, now - last); last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      // tail
      while (pts.length && now - pts[0].t > TAIL_MS) pts.shift();
      if (pts.length > 1) {
        ctx.lineCap = "round";
        for (let i = 1; i < pts.length; i++) {
          const k = i / (pts.length - 1);            // 0 tail → 1 head
          const age = 1 - (now - pts[i].t) / TAIL_MS; // fades with time
          ctx.strokeStyle = k > 0.6 ? head : tail;
          ctx.globalAlpha = Math.max(0, age) * (0.25 + k * 0.65);
          ctx.lineWidth = 0.5 + k * 4.5;
          ctx.beginPath();
          ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
          ctx.lineTo(pts[i].x, pts[i].y);
          ctx.stroke();
        }
        // bright head dot
        const p = pts[pts.length - 1];
        ctx.globalAlpha = Math.max(0, 1 - (now - p.t) / TAIL_MS);
        ctx.fillStyle = head;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill();
      }

      // sparkles
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        s.x += s.vx * dt * 0.06; s.y += s.vy * dt * 0.06; s.vy += 0.0009 * dt; s.spin += dt * 0.004;
        const f = s.life / s.max;
        ctx.globalAlpha = f < 0.85 ? f / 0.85 : (1 - f) / 0.15; // quick pop in, slow fade out
        ctx.fillStyle = s.color;
        star(s.x, s.y, s.size * (0.6 + 0.4 * f), s.spin);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      if (pts.length || sparks.length) raf = requestAnimationFrame(draw);
      else { running = false; ctx.clearRect(0, 0, w, h); } // sleep until the mouse moves
    };

    const wake = () => {
      if (running) return;
      running = true; last = performance.now();
      raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const prev = pts[pts.length - 1];
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (prev) {
        travelled += Math.hypot(e.clientX - prev.x, e.clientY - prev.y);
        while (travelled > SPARK_EVERY) { travelled -= SPARK_EVERY; spawn(e.clientX, e.clientY); }
      }
      wake();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      for (let i = 0; i < 12; i++) spawn(e.clientX, e.clientY, 2.2);
      wake();
    };
    const onLeave = () => { pts.length = 0; };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [fine, reduce]);

  if (!fine || reduce) return null;
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[70] h-full w-full" />;
}
