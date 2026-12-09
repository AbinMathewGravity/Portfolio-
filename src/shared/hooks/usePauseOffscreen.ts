import { useInView } from "motion/react";
import { useRef } from "react";

/** Returns a ref + class that pauses every CSS animation inside while off screen. */
export function usePauseOffscreen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const visible = useInView(ref);
  return { ref, pausedClass: visible ? "" : "paused", visible };
}
