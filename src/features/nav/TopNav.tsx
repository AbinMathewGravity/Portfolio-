import { AnimatePresence, m, useMotionValueEvent } from "motion/react";
import { pageY } from "@/shared/hooks/useScrollProgress";
import { useState } from "react";
import { useActiveSection } from "@/shared/hooks/useActiveSection";
import { cn } from "@/shared/lib/cn";
import { Magnetic } from "@/shared/ui/fx";

const LINKS = [
  { label: "about", id: "about" },
  { label: "projects", id: "projects" },
  { label: "journey", id: "timeline" },
  { label: "terminal", id: "terminal" },
] as const;
const IDS = ["top", ...LINKS.map((l) => l.id), "contact"] as const;
const LABEL: Record<string, string> = Object.fromEntries([...LINKS.map((l) => [l.id, l.label]), ["contact", "contact"]]);

// Floating pill nav; appears after the hero. Underlines the section you're reading.
export function TopNav() {
  const [show, setShow] = useState(false);
  useMotionValueEvent(pageY, "change", (v) => {
    const next = v > window.innerHeight * 0.75;
    setShow((s) => (s === next ? s : next));
  });
  const active = useActiveSection(IDS);
  const here = active && active !== "top" ? LABEL[active] : null;

  return (
    <AnimatePresence>
      {show && (
        <m.nav
          aria-label="Sections"
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="fixed left-1/2 top-4 z-40 flex -translate-x-1/2 items-center gap-4 rounded-full border border-line bg-panel/90 py-2 pl-4 pr-2 font-mono text-xs shadow-[0_10px_40px_-10px_rgb(0_0_0/0.8)] md:gap-6"
        >
          {/* path-style logo: ~/abin/projects */}
          <a href="#top" className="whitespace-nowrap font-bold text-primary">
            ~/abin
            <AnimatePresence mode="wait">
              {here && (
                <m.span key={here} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="font-normal text-text/70">
                  /{here}
                </m.span>
              )}
            </AnimatePresence>
          </a>

          {LINKS.map(({ label, id }) => {
            const on = active === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={on ? "location" : undefined}
                className={cn("relative hidden py-1 transition sm:inline", on ? "text-text" : "text-mute hover:text-text")}
              >
                {label}
                <span
                  className={cn(
                    "absolute -bottom-0.5 left-0 h-[2px] w-full origin-left rounded-full bg-primary transition-transform duration-300",
                    on ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </a>
            );
          })}

          <Magnetic strength={0.4}>
          <a
            href="#contact"
            aria-current={active === "contact" ? "location" : undefined}
            className={cn(
              "whitespace-nowrap rounded-full bg-primary px-4 py-1.5 font-semibold text-void transition",
              active === "contact" && "ring-2 ring-primary/40 ring-offset-2 ring-offset-panel",
            )}
          >
            let's talk
          </a>
          </Magnetic>
        </m.nav>
      )}
    </AnimatePresence>
  );
}
