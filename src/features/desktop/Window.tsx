import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

type Props = { title: string; tabs?: string[]; children: ReactNode; className?: string };

/** App-window frame: title bar + optional editor tabs. Purely visual. */
export function Window({ title, tabs, children, className }: Props) {
  return (
    <section className={cn("flex flex-col overflow-hidden rounded-xl glass", className)}>
      <div className="flex items-center gap-2 border-b border-line px-3 py-2" aria-hidden>
        <span className="h-3 w-3 rounded-full bg-primary" />
        <span className="h-3 w-3 rounded-full bg-primary-soft" />
        <span className="h-3 w-3 rounded-full bg-accent-soft" />
        <span className="ml-3 font-mono text-xs text-mute">{title}</span>
      </div>
      {tabs && (
        <div className="flex gap-px border-b border-line bg-void-2 font-mono text-xs">
          {tabs.map((t, i) => (
            <span key={t} className={cn("px-3 py-1.5", i === 0 ? "bg-panel text-text" : "text-mute")}>{t}</span>
          ))}
        </div>
      )}
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}
