import { useEffect, useRef } from "react";
import { cn } from "@/shared/lib/cn";
import { cssVarName } from "@/shared/theme";

type Props = { className?: string; points?: number; interactive?: boolean };

/**
 * 3D particle sphere (canvas 2D, no WebGL). Fibonacci-sphere points, perspective projection,
 * colors from the theme (accent far → primary near). Give it a position + size via className. Follows the mouse and the points
 * scatter away from the cursor. Pauses off screen / hidden tab; static for reduced motion.
 */
export function ParticleSphere({ className, points = 420, interactive = true }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const near = css.getPropertyValue(cssVarName("primary")).trim() || "#b6ff00";
    const far = css.getPropertyValue(cssVarName("accentSoft")).trim() || "#5c8bff";

    // fibonacci sphere
    const pts: { x: number; y: number; z: number }[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < points; i++) {
      const y = 1 - (i / (points - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      pts.push({ x: Math.cos(golden * i) * r, y, z: Math.sin(golden * i) * r });
    }

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      const r = el.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth || r.width; h = el.clientHeight || r.height;
      cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // pointer: tilt target + repel point (in canvas px)
    let tx = 0, ty = 0, rx = 0, ry = 0, px = -1e4, py = -1e4;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      tx = ny * 1.2; ty = nx * 1.2;
      px = (e.clientX - r.left) * (w / r.width); py = (e.clientY - r.top) * (h / r.height);
    };
    const onLeave = () => { tx = 0; ty = 0; px = py = -1e4; };
    if (interactive) { el.addEventListener("pointermove", onMove); el.addEventListener("pointerleave", onLeave); }

    let visible = true, raf = 0, t0 = performance.now();
    const draw = (now: number) => {
      const t = reduce ? 0 : (now - t0) / 1000;
      rx += (tx - rx) * 0.06; ry += (ty - ry) * 0.06;
      const ay = t * 0.35 + ry, ax = 0.35 + rx;
      const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      const R = Math.min(w, h) * 0.42, cxp = w / 2, cyp = h / 2, persp = 2.4;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        // rotate Y then X
        const x1 = p.x * cy + p.z * sy, z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx, z2 = p.y * sx + z1 * cx;
        const s = persp / (persp - z2);
        let X = cxp + x1 * R * s, Y = cyp + y2 * R * s;
        // scatter from cursor
        const dx = X - px, dy = Y - py, d2 = dx * dx + dy * dy, rad = R * 0.45;
        if (d2 < rad * rad) { const f = (1 - Math.sqrt(d2) / rad) * 18; const d = Math.sqrt(d2) || 1; X += (dx / d) * f; Y += (dy / d) * f; }
        const depth = (z2 + 1) / 2; // 0 far → 1 near
        ctx.globalAlpha = 0.18 + depth * 0.82;
        ctx.fillStyle = depth > 0.62 ? near : far;
        ctx.beginPath();
        ctx.arc(X, Y, (0.6 + depth * 1.6) * Math.max(0.6, R / 140), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (visible && !reduce) raf = requestAnimationFrame(draw);
    };

    let onScreen = true;
    const sync = () => {
      const was = visible;
      visible = onScreen && !document.hidden;
      if (visible && !was) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); });
    io.observe(el);
    const onVis = () => sync();
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave);
    };
  }, [points, interactive]);

  return (
    <div ref={wrap} className={cn("isolate", className)}>
      <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
    </div>
  );
}
