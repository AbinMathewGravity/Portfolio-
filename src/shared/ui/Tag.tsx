import type { ReactNode } from "react";
import type { Accent } from "@/content/types";
import { cn } from "@/shared/lib/cn";
import { ACCENT } from "@/shared/theme";

/** Small mono pill for tech / labels. No accent = neutral. */
export function Tag({ children, accent, className }: { children: ReactNode; accent?: Accent; className?: string }) {
  const a = accent ? ACCENT[accent] : null;
  return (
    <span
      className={cn(
        "rounded-md border px-2 py-0.5 font-mono text-[11px]",
        a ? `${a.border} ${a.soft} ${a.text}` : "border-line bg-void-2 text-text/75",
        className,
      )}
    >
      {children}
    </span>
  );
}
