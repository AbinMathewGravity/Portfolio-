import { m } from "motion/react";
import { projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { Window } from "@/features/desktop/Window";
import { cn } from "@/shared/lib/cn";
import { ACCENT } from "@/shared/ui/accent";
import { SectionLabel } from "@/shared/ui/SectionLabel";
import { Tag } from "@/shared/ui/Tag";

export default function ProjectShowcase() {
  return (
    <section id="projects" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-12 md:py-16">
      <SectionLabel file="projects.tsx" title="Things I built" />
      <div className="space-y-14 md:space-y-20">
        {projects.map((p, i) => <ProjectPanel key={p.id} project={p} flip={i % 2 === 1} />)}
      </div>
    </section>
  );
}

function ProjectPanel({ project: p, flip }: { project: Project; flip: boolean }) {
  return (
    <m.article
      id={`project-${p.id}`}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px 0px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`grid items-center gap-8 md:grid-cols-2 ${flip ? "md:[&>*:first-child]:order-2" : ""}`}
    >
      <Window title={`${p.id}.app`} className="aspect-video">
        {/* add a screenshot at /public/projects/<id>.webp and set `preview` in content/projects.ts */}
        <div className="grid h-full place-items-center bg-void-2 font-mono text-xs text-mute">
          {p.preview ? <img src={p.preview} alt={`${p.name} preview`} loading="lazy" decoding="async" className="h-full w-full object-cover" /> : "preview coming soon"}
        </div>
      </Window>
      <div>
        <p className={cn("font-mono text-xs", ACCENT[p.accent].text)}>// {p.role}</p>
        <h3 className="mt-2 text-3xl font-bold">{p.name}</h3>
        <p className="mt-2 text-mute">{p.tagline}</p>
        <ul className="mt-4 space-y-1 text-sm">
          {p.highlights.map((h) => <li key={h}>▸ {h}</li>)}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          {p.stack.map((s) => <Tag key={s} accent={p.accent}>{s}</Tag>)}
        </div>
        {(p.links.live || p.links.repo) && (
          <div className="mt-5 flex gap-4 font-mono text-xs">
            {p.links.live && <a href={p.links.live} target="_blank" rel="noreferrer" className="text-orange hover:underline">live ↗</a>}
            {p.links.repo && <a href={p.links.repo} target="_blank" rel="noreferrer" className="text-blue-glow hover:underline">code ↗</a>}
          </div>
        )}
      </div>
    </m.article>
  );
}
