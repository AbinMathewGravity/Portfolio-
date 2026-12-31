import { m, type MotionValue } from "motion/react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  lid: MotionValue<number>; // deg: -88 closed → ~-6 open
  rotateX: MotionValue<number>;
  rotateY: MotionValue<number>;
  /** width classes; default fills most of the screen */
  className?: string;
};

const KEYS = Array.from({ length: 13 * 5 });

// Pure-CSS 3D laptop: lid + screen, back shell, keyboard deck, glowing front lip.
export function Laptop({ children, lid, rotateX, rotateY, className = "w-[min(90vw,76vh,1100px)] sm:w-[min(84vw,76vh,1100px)]" }: Props) {
  return (
    <div className={`relative mx-auto ${className}`} style={{ perspective: 2200 }}>
      <m.div style={{ rotateX, rotateY, rotateZ: -2, transformStyle: "preserve-3d" }} className="pointer-events-none relative">
        {/* lid */}
        <m.div style={{ rotateX: lid, transformOrigin: "50% 100%", transformStyle: "preserve-3d" }} className="pointer-events-none relative">
          <div style={{ transform: "translateZ(1px)" }} className="pointer-events-auto relative rounded-[18px] border border-metal-hi bg-void p-[1.5%] shadow-[0_0_0_1px_#000,0_0_80px_-20px_color-mix(in_oklab,var(--color-accent-soft)_55%,transparent)]">
            <div className="absolute left-1/2 top-0 z-10 h-[2.4%] w-[13%] -translate-x-1/2 rounded-b-lg bg-black" />
            <div className="relative aspect-[16/10] overflow-hidden rounded-[6px] bg-black">{children}</div>
            {/* glass sheen */}
            <div className="pointer-events-none absolute inset-0 rounded-[18px] bg-[linear-gradient(115deg,transparent_40%,color-mix(in_oklab,var(--color-text)_5%,transparent)_48%,transparent_56%)]" />
          </div>
          <div className="absolute inset-0 rounded-[18px] border border-metal-hi bg-gradient-to-br from-metal-hi via-metal to-metal-lo pointer-events-none [backface-visibility:hidden] [transform:rotateY(180deg)_translateZ(1px)]">
            <div className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/80 shadow-[0_0_40px_10px] shadow-primary/40" />
          </div>
        </m.div>

        {/* deck */}
        <div className="pointer-events-none absolute left-[-5%] right-[-5%] top-full h-[80%] origin-top" style={{ transform: "rotateX(90deg)", transformStyle: "preserve-3d" }}>
          <div className="absolute inset-0 rounded-b-[24px] rounded-t-md border border-metal-hi bg-gradient-to-b from-metal to-metal-lo">
            <div className="mx-auto mt-[5%] grid w-[84%] grid-cols-13 gap-[0.6%]">
              {KEYS.map((_, i) => (
                <span key={i} className="aspect-[1.15] rounded-[3px] bg-metal-lo shadow-[inset_0_-1px_0_color-mix(in_oklab,var(--color-text)_6%,transparent),0_0_6px_-2px_color-mix(in_oklab,var(--color-accent-soft)_50%,transparent)]" />
              ))}
            </div>
            <div className="mx-auto mt-[6%] h-[30%] w-[36%] rounded-lg border border-metal-hi bg-metal" />
          </div>
          {/* front lip with warm strip */}
          <div className="absolute left-0 right-0 top-full h-[14px] origin-top rounded-b-xl bg-gradient-to-b from-metal-hi to-metal-lo" style={{ transform: "rotateX(-90deg)" }}>
            <div className="absolute left-1/2 top-1/2 h-[3px] w-[18%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_18px_4px] shadow-primary/60" />
          </div>
        </div>
      </m.div>
    </div>
  );
}
