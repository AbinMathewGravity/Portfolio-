import { useEffect, useState } from "react";

/**
 * Scroll-spy: returns the id of the section crossing the middle band of the screen.
 * One IntersectionObserver for all ids — no scroll listeners.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        // pick the visible entry nearest the top of the band
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
        else if (entries.every((e) => !e.isIntersecting) && window.scrollY < window.innerHeight) setActive(null);
      },
      { rootMargin: "-40% 0px -55% 0px" }, // a thin band ~40–45% down the viewport
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);

  return active;
}
