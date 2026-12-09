import { useRef } from "react";
import { SectionLabel } from "@/shared/ui/SectionLabel";
import { TerminalView, type TerminalHandle } from "./TerminalView";

const QUICK = ["help", "neofetch", "projects", "project school-erp", "search redux", "contact", "send", "sudo hire-me"];

export default function TerminalSection() {
  const term = useRef<TerminalHandle>(null);
  return (
    <section id="terminal" className="mx-auto max-w-5xl scroll-mt-24 px-4 py-12 md:py-16">
      <SectionLabel file="zsh" title="Talk to my machine" />
      <div className="overflow-hidden rounded-xl border border-line bg-code shadow-[0_30px_80px_-30px_color-mix(in_oklab,var(--color-blue)_45%,transparent)]">
        <div className="flex items-center gap-2 border-b border-line bg-void-2 px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-orange" />
          <span className="h-3 w-3 rounded-full bg-yellow" />
          <span className="h-3 w-3 rounded-full bg-blue" />
          <span className="mx-auto font-mono text-xs text-mute">abin@workspace: ~ — zsh — 120×32</span>
        </div>
        <TerminalView ref={term} className="h-[460px] p-5 text-sm" />
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {QUICK.map((c) => (
          <button
            key={c}
            onClick={() => term.current?.run(c)}
            className="rounded-md border border-line bg-panel px-3 py-1.5 font-mono text-xs text-mute transition hover:border-orange/60 hover:text-orange"
          >
            $ {c}
          </button>
        ))}
      </div>
    </section>
  );
}
