import { m } from "motion/react";
import { reveal } from "@/shared/lib/motion";
import { ParallaxWord } from "@/shared/ui/fx";

// Editor-tab style section header: "● projects.tsx". `echo` adds a giant outlined word sliding behind it.
export function SectionLabel({ file, title, echo }: { file: string; title: string; echo?: string }) {
  return (
    <header className="relative mb-8">
      {echo && <ParallaxWord word={echo} className="-top-10 -z-10 md:-top-16" />}
      <m.div {...reveal(0)} className="relative inline-flex items-center gap-2 rounded-t-lg border border-b-0 border-line bg-panel px-4 py-1.5 font-mono text-xs text-mute">
        <span className="h-2 w-2 rounded-full bg-primary" />
        {file}
      </m.div>
      <m.h2 {...reveal(1)} className="relative mt-3 text-4xl font-bold tracking-tight md:text-6xl">{title}</m.h2>
    </header>
  );
}
