import { AnimatePresence, m } from "motion/react";
import { useMemo, useState } from "react";
import { experience } from "@/content/profile";
import { cn } from "@/shared/lib/cn";
import { reveal } from "@/shared/lib/motion";
import { durationSince } from "@/shared/lib/time";
import { PulseDot } from "@/shared/ui/PulseDot";
import { LANG_LABEL, buildFiles, type IdeFile, type Lang, type Tok } from "./ideFiles";

const TOK: Record<NonNullable<Tok["c"]>, string> = {
  kw: "text-accent",
  str: "text-primary",
  cm: "text-mute/70",
  doc: "text-doc",
  ty: "text-accent-text",
  num: "text-primary-soft",
  fn: "text-primary-soft",
  h: "font-bold text-text",
  pun: "text-text/60",
};
const BADGE: Record<Lang, { label: string; cls: string }> = {
  ts: { label: "TS", cls: "text-accent-text" },
  cs: { label: "C#", cls: "text-accent" },
  md: { label: "M↓", cls: "text-primary" },
  json: { label: "{}", cls: "text-primary-soft" },
};
const ROOT = "nira-systems";

/** My work at NIRA as a small project you can browse — frontend and .NET side by side. */
export function ExperienceIDE() {
  const files = useMemo(buildFiles, []);
  const [openIds, setOpenIds] = useState<string[]>(["readme"]);
  const [activeId, setActiveId] = useState("readme");
  const active = files.find((f) => f.id === activeId) ?? files[0];
  const job = experience[0];

  const open = (id: string) => {
    setOpenIds((ids) => (ids.includes(id) ? ids : [...ids, id].slice(-4)));
    setActiveId(id);
  };
  const close = (id: string) => {
    setOpenIds((ids) => {
      const next = ids.filter((x) => x !== id);
      if (id === activeId) setActiveId(next.at(-1) ?? "readme");
      return next.length ? next : ["readme"];
    });
  };
  const dirs = ["frontend", "backend"] as const;

  return (
    <m.div {...reveal(3)} className="overflow-hidden rounded-2xl border border-line bg-code shadow-[0_30px_80px_-40px_color-mix(in_oklab,var(--color-accent-soft)_50%,transparent)] md:col-span-6">
      {/* title bar */}
      <div className="flex items-center gap-2 border-b border-line bg-void-2 px-4 py-2.5" aria-hidden>
        <span className="h-3 w-3 rounded-full bg-primary" />
        <span className="h-3 w-3 rounded-full bg-primary-soft" />
        <span className="h-3 w-3 rounded-full bg-accent-soft" />
        <span className="mx-auto font-mono text-xs text-mute">{ROOT} — experience</span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[270px_minmax(0,1fr)]">
        {/* explorer */}
        <nav aria-label="Files" className="border-b border-line bg-deep py-3 font-mono text-[13px] md:border-b-0 md:border-r">
          <p className="px-4 pb-2 text-[10px] uppercase tracking-[0.2em] text-mute">Explorer</p>
          <p className="px-4 py-1 text-text/80">▾ {ROOT}</p>
          <div className="flex gap-1 overflow-x-auto px-2 md:block">
            <FileItem file={files[0]} depth={1} active={activeId} onOpen={open} />
            {dirs.map((d) => (
              <div key={d} className="contents md:block">
                <p className="hidden py-1 pl-7 text-text/70 md:block">▾ {d}</p>
                {files.filter((f) => f.dir === d).map((f) => (
                  <FileItem key={f.id} file={f} depth={2} active={activeId} onOpen={open} />
                ))}
              </div>
            ))}
          </div>
        </nav>

        {/* editor */}
        <div className="min-w-0">
          <div role="tablist" className="flex overflow-x-auto border-b border-line bg-void-2 font-mono text-xs">
            {openIds.map((id) => {
              const f = files.find((x) => x.id === id)!;
              const on = id === activeId;
              return (
                <div key={id} className={cn("group flex shrink-0 items-center border-r border-line", on ? "bg-code text-text" : "text-mute")}>
                  <button role="tab" aria-selected={on} onClick={() => setActiveId(id)} className="flex items-center gap-2 py-2 pl-3 pr-1">
                    <span className={BADGE[f.lang].cls}>{BADGE[f.lang].label}</span>
                    {f.name}
                  </button>
                  <button onClick={() => close(id)} aria-label={`Close ${f.name}`} className="px-2 py-2 opacity-40 hover:opacity-100">×</button>
                  {on && <span className="sr-only">(active)</span>}
                </div>
              );
            })}
          </div>
          <p className="border-b border-line/60 px-4 py-1.5 font-mono text-[11px] text-mute">
            {ROOT} › {active.dir ? `${active.dir} › ` : ""}<span className="text-text/80">{active.name}</span>
          </p>

          <div className="relative h-[460px] overflow-auto">
            <AnimatePresence mode="wait">
              <Code key={active.id} file={active} />
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* status bar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line bg-accent-soft/15 px-4 py-1.5 font-mono text-[11px] text-text/80">
        <span>⎇ main</span>
        <span className="flex items-center gap-1.5"><PulseDot size={1.5} pings={3} /> {job.company} · {durationSince(job.start)}</span>
        <span className="ml-auto">{LANG_LABEL[active.lang]}</span>
        <span className="hidden sm:inline">Ln {active.lines.length}</span>
        <span className="hidden sm:inline">UTF-8</span>
      </div>
    </m.div>
  );
}

function FileItem({ file, depth, active, onOpen }: { file: IdeFile; depth: 1 | 2; active: string; onOpen: (id: string) => void }) {
  const on = file.id === active;
  return (
    <button
      onClick={() => onOpen(file.id)}
      className={cn(
        "flex w-max shrink-0 items-center gap-2 rounded-md py-1 pr-3 text-left transition md:w-full",
        depth === 1 ? "pl-3 md:pl-5" : "pl-3 md:pl-10",
        on ? "bg-accent-soft/15 text-text" : "text-mute hover:bg-white/[0.03] hover:text-text",
      )}
    >
      <span className={cn("w-5 text-[11px]", BADGE[file.lang].cls)}>{BADGE[file.lang].label}</span>
      <span className="truncate text-[12.5px]">{file.name}</span>
    </button>
  );
}

function Code({ file }: { file: IdeFile }) {
  return (
    <m.pre
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="min-w-max py-4 font-mono text-[12.5px] leading-6 md:text-[13px]"
    >
      {file.lines.map((line, i) => (
        <m.div
          key={i}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: Math.min(i * 0.018, 0.5) }}
          className="flex hover:bg-white/[0.03]"
        >
          <span className="w-12 shrink-0 select-none pr-4 text-right text-mute/50">{i + 1}</span>
          <code className="pr-6">
            {line.length ? line.map((tk, j) => <span key={j} className={tk.c ? TOK[tk.c] : "text-text/85"}>{tk.t}</span>) : " "}
          </code>
        </m.div>
      ))}
    </m.pre>
  );
}
