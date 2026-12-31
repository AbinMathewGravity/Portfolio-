import { m } from "motion/react";
import { journey } from "@/content/journey";
import { projects } from "@/content/projects";
import { skills } from "@/content/profile";
import { yearsSince } from "@/shared/lib/time";
import { CountUp } from "@/shared/ui/CountUp";
import { SectionLabel } from "@/shared/ui/SectionLabel";
import { ReleaseTrack } from "./ReleaseTrack";
import { reveal } from "@/shared/lib/motion";

export default function JourneySection() {
  const stats = [
    { value: yearsSince(), suffix: "+", label: "years shipping" },
    { value: journey.length, suffix: "", label: "versions of me" },
    { value: projects.length, suffix: "", label: "projects shipped" },
    { value: skills.reduce((n, g) => n + g.items.length, 0), suffix: "", label: "tools picked up" },
  ];

  return (
    <section id="timeline" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-12 md:py-16">
      <SectionLabel file="CHANGELOG.md" title="The journey so far" echo="SHIPPED" />
      <m.p {...reveal(2)} className="-mt-4 mb-8 max-w-xl text-mute">
        Every developer ships versions of themselves. Here are mine — pick a release to see what changed.
      </m.p>

      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s, i) => (
          <m.div
            key={s.label}
            {...reveal(i)}
            className="glass rounded-xl p-4"
          >
            <p className="font-display text-3xl font-bold tabular-nums md:text-4xl">
              <CountUp value={s.value} delay={i * 0.1} />
              <span className="text-primary">{s.suffix}</span>
            </p>
            <p className="mt-1 font-mono text-[11px] text-mute">{s.label}</p>
          </m.div>
        ))}
      </div>

      <m.div {...reveal(0)}>
        <ReleaseTrack />
      </m.div>
    </section>
  );
}
