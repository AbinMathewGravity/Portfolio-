import { experience, profile, skills } from "@/content/profile";
import { projects } from "@/content/projects";
import { journey } from "@/content/journey";
import { yearsSince } from "@/shared/lib/time";
import { EMAIL_RE, copyText, downloadVCard, links, localTime, mailParts, prettyPhone } from "@/shared/lib/contact";

export type Line = { kind: "in" | "out" | "err" | "accent" | "dim"; text: string; href?: string };
/** A question the terminal asks; the next input goes to `next`. */
export type Ask = { prompt: string; next: (answer: string) => CommandResult };
export type CommandResult = Line[] | "clear" | { lines: Line[]; ask: Ask };

type Group = "info" | "work" | "contact" | "nav" | "system";
type Command = { help: string; group: Group; run: (args: string[]) => CommandResult };

const out = (...t: string[]): Line[] => t.map((text) => ({ kind: "out", text }));
const accent = (text: string): Line => ({ kind: "accent", text });
const dim = (text: string): Line => ({ kind: "dim", text });
const err = (text: string): Line => ({ kind: "err", text });
const link = (text: string, href: string): Line => ({ kind: "out", text, href });

const DIRS: Record<string, string> = { about: "about", projects: "projects", journey: "timeline", terminal: "terminal", contact: "contact" };
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
const openUrl = (url: string) => window.open(url, "_blank", "noopener,noreferrer");

/* ---------- guided message: send ---------- */
function askName(): { lines: Line[]; ask: Ask } {
  return { lines: [], ask: { prompt: "your name ›", next: (n) => (n.trim().length < 2 ? { lines: [err("need a name")], ask: askName().ask } : askEmail(n.trim())) } };
}
function askEmail(name: string): { lines: Line[]; ask: Ask } {
  return {
    lines: [],
    ask: { prompt: "your email ›", next: (e) => (EMAIL_RE.test(e.trim()) ? askBody(name, e.trim()) : { lines: [err("that email doesn't look right")], ask: askEmail(name).ask }) },
  };
}
function askBody(name: string, email: string): { lines: Line[]; ask: Ask } {
  return {
    lines: [],
    ask: {
      prompt: "message ›",
      next: (b) =>
        b.trim().length < 10
          ? { lines: [err("a little more detail please (10+ chars)")], ask: askBody(name, email).ask }
          : {
              lines: [dim("─── preview ───"), ...out(`from: ${name} <${email}>`, `to:   ${profile.email}`, `body: ${b.trim()}`)],
              ask: {
                prompt: "send? (y/n) ›",
                next: (yn) => {
                  if (!/^y(es)?$/i.test(yn.trim())) return [dim("cancelled. nothing sent.")];
                  const { subject, body } = mailParts({ name, email, topic: "Hello from the terminal", body: b.trim() });
                  return [
                    accent("✓ message ready — click one to send (everything is filled in):"),
                    link("  → Gmail", links.gmail(subject, body)),
                    link("  → Outlook", links.outlook(subject, body)),
                    link("  → WhatsApp", links.whatsapp(`Hi Abin, I'm ${name} (${email}). ${b.trim()}`)),
                    link("  → Mail app", links.mail(subject, body)),
                  ];
                },
              },
            },
    },
  };
}

export const COMMANDS: Record<string, Command> = {
  help: {
    help: "list commands",
    group: "system",
    run: () => {
      const groups: Group[] = ["info", "work", "contact", "nav", "system"];
      return groups.flatMap((g) => [
        accent(`# ${g}`),
        ...out(...Object.entries(COMMANDS).filter(([, c]) => c.group === g).map(([k, c]) => `  ${k.padEnd(12)} ${c.help}`)),
      ]).concat(dim("Tab completes · ↑/↓ history · Ctrl+C cancels · Ctrl+L clears"));
    },
  },

  /* info */
  whoami: { help: "short intro", group: "info", run: () => out(`${profile.name} — ${profile.role}`, profile.tagline) },
  neofetch: {
    help: "system info",
    group: "info",
    run: () => [
      accent(`${profile.handle}@workspace`),
      dim("──────────────────────────────"),
      ...out(
        `role       ${profile.role}`,
        `location   ${profile.location}`,
        `uptime     ${yearsSince()}+ years shipping`,
        `stack      React · React Native · TypeScript · .NET`,
        `projects   ${projects.length} in ~/projects`,
        `status     ${profile.availability}`,
      ),
    ],
  },
  about: { help: "who am I", group: "info", run: () => out(profile.summary) },
  skills: {
    help: "tech stack · skills <word> to filter",
    group: "info",
    run: ([q]) => {
      const rows = skills
        .map((g) => ({ ...g, items: q ? g.items.filter((i) => i.toLowerCase().includes(q.toLowerCase())) : g.items }))
        .filter((g) => g.items.length);
      return rows.length ? out(...rows.map((g) => `${g.label.padEnd(14)} ${g.items.join(", ")}`)) : [err(`no skill matching '${q}'`)];
    },
  },
  education: { help: "degree", group: "info", run: () => out(profile.education.degree, `${profile.education.school}, ${profile.education.year}`) },

  /* work */
  experience: {
    help: "work history",
    group: "work",
    run: () => experience.flatMap((j) => [accent(`${j.title} @ ${j.company} (${j.period})`), ...out(...j.points.map((p) => `  - ${p}`))]),
  },
  dotnet: {
    help: "my .NET / backend side",
    group: "work",
    run: () => {
      const b = experience[0]?.backend;
      if (!b) return [err("no backend info")];
      return [accent(".NET · C# · ASP.NET Core"), ...out(b.summary, ...b.points.map((p) => `  › ${p}`)), dim(b.tags.join(" · "))];
    },
  },
  projects: { help: "list projects", group: "work", run: () => [...out(...projects.map((p) => `• ${p.id.padEnd(18)} ${p.name} — ${p.tagline}`)), dim("details: project <id> · jump: open <id>")] },
  project: {
    help: "project <id> — full details",
    group: "work",
    run: ([id]) => {
      const p = projects.find((x) => x.id === id);
      if (!p) return [err(`usage: project <id>. ids: ${projects.map((x) => x.id).join(", ")}`)];
      return [accent(`${p.name} — ${p.tagline}`), ...out(`role   ${p.role}`, `stack  ${p.stack.join(", ")}`, ...p.highlights.map((h) => `  ▸ ${h}`))];
    },
  },
  open: {
    help: "open <project-id> — scroll to it",
    group: "work",
    run: ([id]) => {
      const p = projects.find((x) => x.id === id);
      if (!p) return [err(`not found: ${id ?? ""}. try 'projects'`)];
      go(`project-${p.id}`);
      return out(`opening ${p.name}...`);
    },
  },
  search: {
    help: "search <word> — across projects & skills",
    group: "work",
    run: (args) => {
      const q = args.join(" ").toLowerCase();
      if (!q) return [err("usage: search <word>, e.g. search redux")];
      const hitP = projects.filter((p) => [p.name, p.tagline, ...p.stack, ...p.highlights].some((s) => s.toLowerCase().includes(q)));
      const hitS = skills.flatMap((g) => g.items.filter((i) => i.toLowerCase().includes(q)));
      if (!hitP.length && !hitS.length) return [err(`nothing found for '${q}'`)];
      return [
        ...(hitP.length ? [accent(`projects (${hitP.length})`), ...out(...hitP.map((p) => `  ${p.id.padEnd(18)} ${p.name}`))] : []),
        ...(hitS.length ? [accent(`skills (${hitS.length})`), ...out(`  ${hitS.join(", ")}`)] : []),
      ];
    },
  },
  log: { help: "changelog of my journey", group: "work", run: () => out(...[...journey].reverse().map((c) => `${c.version.padEnd(5)} ${c.when.padEnd(9)} ${c.title}${c.current ? "  (latest)" : ""}`)) },

  /* contact */
  contact: {
    help: "all ways to reach me",
    group: "contact",
    run: () => [
      link(`email     ${profile.email}`, links.mail("Hi Abin")),
      link(`phone     ${prettyPhone()}`, links.tel()),
      link(`whatsapp  chat now`, links.whatsapp()),
      link(`linkedin  ${links.linkedin().replace("https://", "")}`, links.linkedin()),
      dim(`local time ${localTime()} IST · ${profile.availability}`),
      dim("or type 'send' to write a message right here"),
    ],
  },
  send: { help: "write me a message (guided)", group: "contact", run: () => ({ lines: [accent("new message — Ctrl+C to cancel")], ask: askName().ask }) },
  mail: {
    help: "mail [subject] — email me",
    group: "contact",
    run: (args) => {
      const subject = args.join(" ") || "Hi Abin";
      return [accent("pick one:"), link("  → Gmail", links.gmail(subject)), link("  → Outlook", links.outlook(subject)), link("  → Mail app", links.mail(subject))];
    },
  },
  call: { help: "my phone number", group: "contact", run: () => [link(`  📞 ${prettyPhone()}  (tap on a phone to call)`, links.tel()), link("  → or WhatsApp me", links.whatsapp()), dim("'copy phone' copies it")] },
  whatsapp: { help: "chat on WhatsApp", group: "contact", run: () => { openUrl(links.whatsapp()); return [dim("opening WhatsApp...")]; } },
  linkedin: { help: "open my LinkedIn", group: "contact", run: () => { openUrl(links.linkedin()); return [dim("opening LinkedIn...")]; } },
  copy: {
    help: "copy email|phone",
    group: "contact",
    run: ([what]) => {
      const v = what === "email" ? profile.email : what === "phone" ? profile.phone : null;
      if (!v) return [err("usage: copy email | copy phone")];
      void copyText(v);
      return [accent(`✓ ${what} copied: ${v}`)];
    },
  },
  vcard: { help: "download my contact card", group: "contact", run: () => { downloadVCard(); return [dim("downloading Abin-Mathew.vcf...")]; } },
  sudo: {
    help: "try: sudo hire-me",
    group: "contact",
    run: ([what]) => {
      if (what !== "hire-me") return [err("nice try.")];
      go("contact");
      return [accent("[sudo] permission granted ✓"), ...out(`mail ${profile.email}`, "let's build something."), dim("→ jumping to contact")];
    },
  },

  /* nav */
  ls: { help: "list sections", group: "nav", run: () => out(Object.keys(DIRS).map((d) => `${d}/`).join("   ")) },
  cd: {
    help: "cd <section> — jump there",
    group: "nav",
    run: ([d]) => {
      if (!d || d === "~" || d === "..") { go("top"); return [dim("→ ~")]; }
      const id = DIRS[d.replace(/\/$/, "")];
      if (!id) return [err(`cd: no such section: ${d}. try 'ls'`)];
      go(id);
      return [dim(`→ ${d}`)];
    },
  },

  /* system */
  date: { help: "date & my local time", group: "system", run: () => out(new Date().toString(), `Abin's time: ${localTime()} IST`) },
  echo: { help: "echo <text>", group: "system", run: (a) => out(a.join(" ")) },
  clear: { help: "clear screen", group: "system", run: () => "clear" },
};

export const COMMAND_NAMES = [...Object.keys(COMMANDS), "history"];

/** Closest command name within 2 edits, for "did you mean". */
function suggest(input: string) {
  const d = (a: string, b: string) => {
    const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  };
  let best: string | null = null;
  let score = 3;
  for (const c of COMMAND_NAMES) { const s = d(input, c); if (s < score) { score = s; best = c; } }
  return best;
}

export function runCommand(input: string): CommandResult {
  const [cmd, ...args] = input.trim().split(/\s+/);
  if (!cmd) return [];
  const c = COMMANDS[cmd.toLowerCase()];
  if (c) return c.run(args);
  const s = suggest(cmd.toLowerCase());
  return [err(`command not found: ${cmd}${s ? ` — did you mean '${s}'?` : ". type 'help'"}`)];
}
