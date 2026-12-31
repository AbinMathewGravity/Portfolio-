import { useRef, useState } from "react";
import { SectionLabel } from "@/shared/ui/SectionLabel";
import { TerminalView, type TerminalHandle } from "./TerminalView";
import { HOVER_FILL } from "@/shared/ui/fx";
import { m } from "motion/react";
import { reveal } from "@/shared/lib/motion";

// Starter commands, each with a plain-English hint so first-time visitors know what they do.
const QUICK: { cmd: string; hint: string }[] = [
  { cmd: "whoami", hint: "who I am" },
  { cmd: "projects", hint: "what I built" },
  { cmd: "skills", hint: "my stack" },
  { cmd: "search react", hint: "find a skill" },
  { cmd: "experience", hint: "where I work" },
  { cmd: "contact", hint: "reach me" },
  { cmd: "send", hint: "message me" },
  { cmd: "help", hint: "all commands" },
];

export default function TerminalSection() {
  const term = useRef<TerminalHandle>(null);
  const [asking, setAsking] = useState(false);
  return (
    <section id="terminal" className="mx-auto max-w-5xl scroll-mt-24 px-4 py-12 md:py-16">
      <SectionLabel file="zsh" title="Talk to my machine" echo="SHELL" />
      <m.div {...reveal(0)} className="overflow-hidden rounded-xl border border-line bg-code shadow-[0_30px_80px_-30px_color-mix(in_oklab,var(--color-accent-soft)_45%,transparent)]">
        <div className="flex items-center gap-2 border-b border-line bg-void-2 px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-primary" />
          <span className="h-3 w-3 rounded-full bg-primary-soft" />
          <span className="h-3 w-3 rounded-full bg-accent-soft" />
          <span className="mx-auto font-mono text-xs text-mute">abin@workspace: ~ — zsh — 120×32</span>
        </div>
        <TerminalView ref={term} onAskChange={setAsking} className="h-[460px] p-5 text-sm" />
      </m.div>
      <m.div {...reveal(1)} className="mt-5">
        <p className="mb-2 font-mono text-[11px] text-mute">
          {asking ? "answering a question — type in the terminal, or:" : "new here? click one to try it ↓  (or type anything — plain English works)"}
        </p>
        <div className="flex flex-wrap gap-2">
          {asking ? (
            <button
              onClick={() => term.current?.cancel()}
              className={`${HOVER_FILL} rounded-md border border-line bg-panel px-3 py-1.5 font-mono text-xs text-mute transition hover:text-primary`}
            >
              ✕ cancel message
            </button>
          ) : (
            QUICK.map(({ cmd, hint }) => (
              <button
                key={cmd}
                onClick={() => term.current?.run(cmd)}
                title={`runs: ${cmd}`}
                className={`${HOVER_FILL} group flex items-baseline gap-2 rounded-md border border-line bg-panel px-3 py-1.5 font-mono text-xs transition`}
              >
                <span className="text-primary">$ {cmd}</span>
                <span className="font-sans text-[11px] text-mute group-hover:text-text">{hint}</span>
              </button>
            ))
          )}
        </div>
      </m.div>
    </section>
  );
}
