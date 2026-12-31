import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

/**
 * Card stack reveal: cards wait stacked behind the main one and fan out on hover.
 * `back` cards render behind `children`, first = nearest. Pure CSS (GPU transforms).
 */
export function CardStack({ children, back, fan = "right", className }: { children: ReactNode; back: ReactNode[]; fan?: "left" | "right"; className?: string }) {
  return (
    <div className={cn("card-stack group/stack relative", fan === "left" && "fan-left", className)}>
      {back.slice(0, 3).map((card, i) => (
        <div key={i} aria-hidden className="card-stack-back absolute inset-0" style={{ ["--i" as string]: i + 1, zIndex: 3 - i }}>
          {card}
        </div>
      ))}
      <div className="card-stack-front relative z-10">{children}</div>
    </div>
  );
}
