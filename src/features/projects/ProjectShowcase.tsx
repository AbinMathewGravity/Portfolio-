import { AnimatePresence, m } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { cn } from "@/shared/lib/cn";
import { EASE_OUT, reveal } from "@/shared/lib/motion";
import { ACCENT, color } from "@/shared/theme";
import { SectionLabel } from "@/shared/ui/SectionLabel";
import { Tag } from "@/shared/ui/Tag";
import { CardStack, HOVER_FILL, Parallax, PixelReveal, SPOTLIGHT, spotlight } from "@/shared/ui/fx";
import { BrowserMock, PhoneMock } from "./AppMock";
import { SHOW_ALL_PROJECTS } from "@/shared/lib/events";

/* ---------- what kind of work each project is (read from its stack) ---------- */
const KINDS = {
  mobile: { label: "Mobile", test: /react native|android|ios/i },
  web: { label: "Web", test: /^react(\.js| 19)?$|blazor|tailwind/i },
  api: { label: "API / .NET", test: /\.net|asp\.net|fastapi|c#/i },
  ai: { label: "AI", test: /openai|faiss|chroma|embedding/i },
} as const;
type Kind = keyof typeof KINDS;
const kindsOf = (p: Project) => (Object.keys(KINDS) as Kind[]).filter((k) => p.stack.some((s) => KINDS[k].test.test(s)));
const num = (p: Project) => String(projects.indexOf(p) + 1).padStart(2, "0");


export default function ProjectShowcase() {
  const [filter, setFilter] = useState<Kind | "all">("all");
  useEffect(() => {
    const on = () => setFilter("all");
    window.addEventListener(SHOW_ALL_PROJECTS, on);
    return () => window.removeEventListener(SHOW_ALL_PROJECTS, on);
  }, []);

  const tabs = useMemo(
    () => [
      { id: "all" as const, label: "All", n: projects.length },
      ...(Object.keys(KINDS) as Kind[]).map((k) => ({ id: k, label: KINDS[k].label, n: projects.filter((p) => kindsOf(p).includes(k)).length })),
    ],
    [],
  );
  const list = filter === "all" ? projects : projects.filter((p) => kindsOf(p).includes(filter));
  const [featured, ...rest] = list;

  return (
    <section id="projects" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-12 md:py-16">
      <SectionLabel file="projects.tsx" title="Things I built" echo="BUILT" />

      {/* filters */}
      <m.div {...reveal(2)} role="tablist" aria-label="Filter projects" className="-mt-2 mb-8 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={filter === t.id}
            onClick={() => setFilter(t.id)}
            className={cn(
              HOVER_FILL,
              "flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-xs transition",
              filter === t.id ? "border-primary bg-primary text-void" : "border-line bg-panel text-mute hover:text-text",
            )}
          >
            {t.label}
            <span className={cn("rounded-full px-1.5 text-[10px]", filter === t.id ? "bg-void/20" : "bg-line text-mute")}>{t.n}</span>
          </button>
        ))}
      </m.div>

      <AnimatePresence mode="popLayout" initial={false}>
        {featured && <FeatureCase key={`f-${featured.id}`} project={featured} />}
      </AnimatePresence>

      <div className="mt-14 grid gap-6 md:grid-cols-2 md:mt-16">
        <AnimatePresence mode="popLayout" initial={false}>
          {rest.map((p, i) => <ProjectCard key={p.id} project={p} i={i} />)}
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ---------- the visual: browser and/or phone on a lit stage ---------- */
function Stage({ project: p, big }: { project: Project; big?: boolean }) {
  const k = kindsOf(p);
  const mobile = k.includes("mobile");
  const web = k.includes("web") || !mobile;
  const glow = { background: `radial-gradient(ellipse at 50% 110%, color-mix(in oklab, ${color[p.accent]} 35%, transparent), transparent 65%)` };

  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-line bg-void-2", big ? "aspect-[4/3] md:aspect-[16/11]" : "aspect-[16/10]")}>
      <div aria-hidden className="absolute inset-0" style={glow} />
      <div aria-hidden className="grid-bg absolute inset-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      {p.preview ? (
        <img src={p.preview} alt={`${p.name} screen`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 transition duration-500 group-hover:-translate-y-1.5">
          {web && (
            <BrowserMock
              project={p}
              className={cn("absolute", mobile ? "left-[7%] top-[12%] w-[66%]" : "left-1/2 top-[11%] w-[80%] -translate-x-1/2")}
            />
          )}
          {mobile && (
            <PhoneMock project={p} className={cn("absolute top-[10%]", web ? "right-[8%] w-[23%]" : "left-1/2 w-[27%] -translate-x-1/2")} />
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- featured: a full-width case study ---------- */
function FeatureCase({ project: p }: { project: Project }) {
  const a = ACCENT[p.accent];
  return (
    <m.article
      id={`project-${p.id}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, ease: EASE_OUT }}
      className="group grid scroll-mt-28 items-center gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-12"
    >
      <Parallax speed={0.05}>
        <CardStack fan="left" back={[<BackCard key="s" title="stack.json" accent={p.accent} items={p.stack} />, <BackCard key="h" title="highlights.md" accent={p.accent} items={p.highlights} />]}>
          <PixelReveal cols={16} rows={11} className="rounded-2xl">
            <Stage project={p} big />
          </PixelReveal>
        </CardStack>
      </Parallax>

      <div>
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className={cn("font-display text-5xl font-bold leading-none md:text-6xl", a.text)}>{num(p)}</span>
          <span className="h-px flex-1 bg-gradient-to-r from-line to-transparent" />
          <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-[10px] text-primary">featured</span>
        </div>
        <p className={cn("mt-5 font-mono text-xs", a.text)}>// {p.role}</p>
        <h3 className="mt-1 text-3xl font-bold tracking-tight md:text-5xl">{p.name}</h3>
        <p className="mt-3 text-lg text-mute">{p.tagline}</p>
        <ol className="mt-5 space-y-2.5 text-sm">
          {p.highlights.map((h, i) => (
            <li key={h} className="flex gap-3">
              <span className={cn("mt-0.5 font-mono text-[11px]", a.text)}>{String(i + 1).padStart(2, "0")}</span>
              <span className="text-text/85">{h}</span>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap gap-2">{p.stack.map((s) => <Tag key={s} accent={p.accent}>{s}</Tag>)}</div>
        <Links project={p} />
      </div>
    </m.article>
  );
}

/* ---------- the rest: spotlight cards ---------- */
function ProjectCard({ project: p, i }: { project: Project; i: number }) {
  const a = ACCENT[p.accent];
  return (
    <m.article
      id={`project-${p.id}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, delay: (i % 2) * 0.12, ease: EASE_OUT }}
      {...spotlight}
      style={{ "--spot": color[p.accent] } as React.CSSProperties}
      className={cn(SPOTLIGHT, "group flex scroll-mt-28 flex-col rounded-2xl border border-line bg-card p-3 transition-colors hover:border-line/0", a.hoverBorder)}
    >
      <Stage project={p} />
      <div className="flex flex-1 flex-col p-3 pt-5">
        <div className="flex items-center justify-between font-mono text-[11px]">
          <span className={a.text}>{num(p)} · {p.role}</span>
          <span className="flex gap-1.5">{kindsOf(p).map((k) => <span key={k} className="rounded bg-line px-1.5 py-0.5 text-mute">{KINDS[k].label}</span>)}</span>
        </div>
        <h3 className="mt-2 text-2xl font-bold tracking-tight">{p.name}</h3>
        <p className="mt-1 text-sm text-mute">{p.tagline}</p>
        <ul className="mt-4 space-y-1.5 text-sm text-text/85">
          {p.highlights.slice(0, 2).map((h) => <li key={h} className="flex gap-2"><span className={a.text}>▸</span>{h}</li>)}
        </ul>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-5">{p.stack.slice(0, 5).map((s) => <Tag key={s} accent={p.accent}>{s}</Tag>)}</div>
        <Links project={p} />
      </div>
    </m.article>
  );
}

function Links({ project: p }: { project: Project }) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-4 font-mono text-xs">
      {p.links.live && <a href={p.links.live} target="_blank" rel="noreferrer" className="text-primary hover:underline">live ↗</a>}
      {p.links.repo && <a href={p.links.repo} target="_blank" rel="noreferrer" className="text-accent-text hover:underline">code ↗</a>}
      {!p.links.live && !p.links.repo && (
        <a href="#contact" className="group/l inline-flex items-center gap-1 text-mute transition hover:text-primary">
          private client work — ask me about it <span className="transition group-hover/l:translate-x-1">→</span>
        </a>
      )}
    </div>
  );
}

/** Card waiting behind the featured visual; fans out on hover (CardStack). */
function BackCard({ title, items, accent }: { title: string; items: string[]; accent: Project["accent"] }) {
  return (
    <div className={cn("h-full overflow-hidden rounded-2xl border bg-panel p-4", ACCENT[accent].border)}>
      <p className={cn("font-mono text-[11px]", ACCENT[accent].text)}>{title}</p>
      <ul className="mt-2 space-y-1 font-mono text-[11px] text-text/70">
        {items.slice(0, 5).map((t) => <li key={t} className="truncate">• {t}</li>)}
      </ul>
    </div>
  );
}
