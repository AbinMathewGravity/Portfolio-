import { m } from "motion/react";
import { experience, profile, skills } from "@/content/profile";
import { projects } from "@/content/projects";
import { usePauseOffscreen } from "@/shared/hooks/usePauseOffscreen";
import { cn } from "@/shared/lib/cn";
import { reveal } from "@/shared/lib/motion";
import { ACCENT, accentAt } from "@/shared/theme";
import { SectionLabel } from "@/shared/ui/SectionLabel";
import { ExperienceIDE } from "./ExperienceIDE";
import { RoleHero } from "./RoleHero";
import { SkillMarquee } from "./SkillMarquee";

export default function AboutSection() {
  const job = experience[0];
  const { ref, pausedClass } = usePauseOffscreen<HTMLElement>();
  const numbers = [
    [projects.length, "projects shipped"],
    [profile.platforms.filter((p) => p !== "Web").length, "app stores"],
    [skills.reduce((n, g) => n + g.items.length, 0), "tools in stack"],
    [job.impact.length + (job.backend ? 1 : 0), "areas I own"],
  ] as const;
  const half = Math.ceil(skills.length / 2);

  return (
    <section ref={ref} id="about" className={cn("mx-auto max-w-6xl scroll-mt-24 px-4 py-12 md:py-16", pausedClass)}>
      <SectionLabel file="experience.log" title="Where I work" echo="WORK" />

      <div className="grid gap-4 md:grid-cols-6">
        <RoleHero job={job} />

        {/* open stat line — no boxes */}
        <div className="grid grid-cols-2 gap-y-6 py-4 sm:grid-cols-4 md:col-span-6 lg:grid-cols-6 lg:divide-x lg:divide-line">
          <m.div {...reveal(0)} className="col-span-2 sm:col-span-4 lg:col-span-2 lg:pr-6">
            <p className="font-mono text-[11px] text-accent">// education</p>
            <p className="mt-1 font-semibold leading-snug">{profile.education.degree}</p>
            <p className="font-mono text-[11px] text-mute">{profile.education.school.split(" (")[0]} · {profile.education.year}</p>
          </m.div>
          {numbers.map(([n, label], i) => (
            <m.div key={label} {...reveal(i + 1)} className="lg:px-6">
              <p className={cn("font-display text-4xl font-bold tracking-tight", ACCENT[accentAt(i)].text)}>{n}</p>
              <p className="mt-1 font-mono text-[11px] text-mute">{label}</p>
            </m.div>
          ))}
        </div>

        <ExperienceIDE />
      </div>

      <m.div {...reveal(0)} className="mt-12 space-y-3 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <SkillMarquee items={skills.slice(0, half).flatMap((g) => g.items)} />
        <SkillMarquee items={skills.slice(half).flatMap((g) => g.items)} reverse />
      </m.div>
    </section>
  );
}
