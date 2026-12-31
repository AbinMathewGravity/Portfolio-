import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { cn } from "@/shared/lib/cn";
import { yearsSince } from "@/shared/lib/time";
import { ACCENT, accentAt, tone } from "@/shared/theme";
import { PHOTO } from "@/shared/lib/asset";
import { ParticleSphere } from "@/shared/ui/fx";

// The "website" shown on the laptop. Fixed 1280×756 canvas: text left, tech orbit right.
const OUTER = ["React", "TypeScript", "React Native", ".NET", "TanStack", "Tailwind"];
const INNER = ["Redux", "Firebase", "Vite", "OpenAI"];
export const AVATAR = PHOTO.avatar;
const NAV = [["about", "about"], ["projects", "projects"], ["journey", "timeline"], ["contact", "contact"]] as const;

export function SiteView({ onTerminal }: { onTerminal: () => void }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-void text-text">
      {/* moving color glow (aurora) on the text side — transform-only, cheap */}
      <div className="aurora aurora-a pointer-events-none absolute left-[700px] top-[-120px] h-[620px] w-[620px] rounded-full" style={{ background: `radial-gradient(circle, ${tone("accent", 32)}, transparent 65%)` }} />
      <div className="aurora aurora-b pointer-events-none absolute left-[860px] top-[330px] h-[560px] w-[560px] rounded-full" style={{ background: `radial-gradient(circle, ${tone("accentSoft", 30)}, transparent 65%)` }} />
      <div className="aurora aurora-c pointer-events-none absolute left-[-80px] top-[420px] h-[460px] w-[460px] rounded-full" style={{ background: `radial-gradient(circle, ${tone("primary", 22)}, transparent 65%)` }} />

      {/* film grain so the dark side isn't flat */}
      <div className="noise pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-soft-light" />
      {/* floating deco squares */}
      {[
        ["left-[46%] top-[18%]", "h-5 w-5 border-primary/70", "0s"],
        ["left-[8%] top-[80%]", "h-8 w-8 border-accent-soft/50", "-2s"],
        ["left-[52%] top-[82%]", "h-4 w-4 bg-primary/80", "-4s"],
        ["left-[92%] top-[20%]", "h-6 w-6 border-accent/60 rounded-full", "-1s"],
      ].map(([pos, look, d]) => (
        <span key={pos} className={`float-bob absolute border ${pos} ${look}`} style={{ animationDelay: d }} />
      ))}

      <nav className="absolute left-1/2 top-7 flex -translate-x-1/2 items-center gap-10 rounded-full border border-line bg-panel/90 py-3 pl-6 pr-3 text-[17px]">
        <span className="font-mono text-[20px] font-bold text-primary">AM/</span>
        {NAV.map(([label, id]) => (
          <a key={id} href={`#${id}`} className="text-mute transition hover:text-text">{label}</a>
        ))}
        <button onClick={onTerminal} className="rounded-full border border-line whitespace-nowrap px-4 py-1.5 font-mono text-[15px] text-accent-text hover:border-accent-soft/60">
          &gt;_ terminal
        </button>
        <a href="#contact" className="whitespace-nowrap rounded-full bg-primary px-5 py-2 font-semibold text-void">Let's talk</a>
      </nav>

      <div className="absolute left-20 top-[130px] w-[620px]">
        <p className="font-mono text-[22px] text-mute">Hello, I'm</p>
        <p className="mt-2 font-display text-[96px] font-bold leading-[0.95] tracking-tight">
          Abin<br />Mathew<span className="text-primary">.</span>
        </p>
        <span className="mt-6 inline-block rounded-md bg-accent-soft px-3 py-1 font-mono text-[20px] text-white">{profile.role}</span>
        <p className="mt-5 text-[21px] leading-snug text-mute">{profile.tagline}</p>
        <div className="mt-8 flex gap-4 text-[18px]">
          <a href="#projects" className="rounded-full bg-primary px-6 py-3 font-semibold text-void">View projects</a>
          <a href={`mailto:${profile.email}`} className="rounded-full border border-line px-6 py-3 text-text hover:border-accent-soft/60">Email me</a>
        </div>
        <div className="mt-10 flex gap-10">
          {[[`${yearsSince()}+`, "years shipping"], [String(projects.length), "projects"], [String(profile.platforms.length), "platforms"]].map(([n, l]) => (
            <div key={l}>
              <p className="font-display text-[44px] font-bold leading-none">{n}</p>
              <p className="mt-1 font-mono text-[15px] text-mute">{l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* tech orbit */}
      <div className="absolute left-[760px] top-[140px] h-[480px] w-[480px]">
        <div className="absolute inset-[120px] grid place-items-center rounded-full" style={{ background: `radial-gradient(circle, ${tone("accent", 30)}, transparent 70%)` }}>
          <ParticleSphere className="absolute inset-0" points={260} interactive={false} />
          <span className="relative font-mono text-[40px] font-bold">&lt;/&gt;</span>
        </div>
        <Orbit items={OUTER} radius={230} duration={60} />
        <Orbit items={INNER} radius={140} duration={40} reverse offset={1} />
      </div>
    </div>
  );
}

function Orbit({ items, radius, duration, reverse = false, offset = 0 }: { items: string[]; radius: number; duration: number; reverse?: boolean; offset?: number }) {
  const spin = { animationDuration: `${duration}s`, animationDirection: reverse ? "reverse" : "normal" } as const;
  // chips spin the other way so text stays upright
  const counter = { animationDuration: `${duration}s`, animationDirection: reverse ? "normal" : "reverse" } as const;
  return (
    <div className="orbit absolute inset-0" style={spin}>
      <div className="absolute rounded-full border border-dashed border-line" style={{ inset: 240 - radius }} />
      {items.map((t, i) => {
        const a = (i / items.length) * Math.PI * 2;
        return (
          <div key={t} className="absolute" style={{ left: 240 + Math.cos(a) * radius, top: 240 + Math.sin(a) * radius }}>
            <span
              className={cn("orbit-counter absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border bg-panel px-3 py-1.5 font-mono text-[15px]", ACCENT[accentAt(i + offset)].border, ACCENT[accentAt(i + offset)].text)}
              style={counter}
            >
              {t}
            </span>
          </div>
        );
      })}
    </div>
  );
}
