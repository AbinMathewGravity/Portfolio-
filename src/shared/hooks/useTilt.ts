import { useMotionValue, useSpring } from "motion/react";

/**
 * Mouse-only 3D tilt. Spread `style` on an m.* element and wire the handlers.
 * `max` = degrees at the card edge.
 */
export function useTilt(max = 6) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 150, damping: 15 });
  const rotateY = useSpring(ry, { stiffness: 150, damping: 15 });

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * max);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * max);
  };
  const reset = () => { rx.set(0); ry.set(0); };

  return { style: { rotateX, rotateY, transformStyle: "preserve-3d" as const }, onPointerMove, reset };
}
