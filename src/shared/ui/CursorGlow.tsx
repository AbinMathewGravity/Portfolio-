import { m, useMotionValue, useSpring } from "motion/react";
import { useEffect } from "react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { tone } from "@/shared/theme";

// Soft blue glow that trails the cursor. Off on touch devices.
export function CursorGlow() {
  const fine = useMediaQuery("(pointer: fine)");
  const x = useMotionValue(-500);
  const y = useMotionValue(-500);
  const sx = useSpring(x, { stiffness: 120, damping: 20 });
  const sy = useSpring(y, { stiffness: 120, damping: 20 });

  useEffect(() => {
    if (!fine) return;
    const move = (e: PointerEvent) => { x.set(e.clientX - 200); y.set(e.clientY - 200); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [fine, x, y]);

  if (!fine) return null;
  return (
    <m.div
      aria-hidden
      style={{ x: sx, y: sy, background: `radial-gradient(circle, ${tone("accentSoft", 18)}, transparent 65%)` }}
      className="pointer-events-none fixed left-0 top-0 z-0 h-[400px] w-[400px] rounded-full will-change-transform"
    />
  );
}
