import { m } from "motion/react";
import type { Job } from "@/content/types";
import { profile } from "@/content/profile";
import { reveal } from "@/shared/lib/motion";
import { durationSince, monthLabel } from "@/shared/lib/time";
import { PulseDot } from "@/shared/ui/PulseDot";

/** Big current-job card with a rotating gradient border. */
export function JobCard({ job }: { job: Job }) {
  const current = /present/i.test(job.period);
  return (
    <m.article {...reveal(0)} className="glow-border relative rounded-2xl p-px md:col-span-4 md:row-span-2">
      <div className="relative h-full overflow-hidden rounded-2xl bg-card p-6 md:p-8">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-25" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-blue to-purple font-mono text-lg font-bold">
              {job.company[0]}
            </span>
            <div>
              <p className="text-lg font-semibold">{job.company}</p>
              <p className="font-mono text-xs text-mute">{job.place}</p>
            </div>
            {current && (
              <span className="ml-auto flex items-center gap-2 rounded-full border border-orange/40 bg-orange/10 px-3 py-1 font-mono text-[11px] text-orange">
                <PulseDot /> currently here
              </span>
            )}
          </div>

          <h3 className="mt-8 text-3xl font-bold tracking-tight md:text-5xl">{job.title}</h3>
          <p className="mt-3 max-w-xl text-mute">{profile.summary}</p>

          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-line pt-6">
            <Metric value={current ? durationSince(job.start) : job.period} label={current ? "and counting" : "duration"} />
            <Metric value={monthLabel(job.start)} label="joined" />
            <Metric value={job.highlight.value} label={job.highlight.label} />
          </div>
        </div>
      </div>
    </m.article>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-base font-bold leading-tight sm:text-lg md:text-2xl">{value}</p>
      <p className="font-mono text-[11px] text-mute">{label}</p>
    </div>
  );
}
