import { SHOW_ALL_PROJECTS } from "@/shared/lib/events";
import { experience, profile, skills } from "@/content/profile";
import { projects } from "@/content/projects";
import { journey } from "@/content/journey";
import { scrollToId } from "@/shared/lib/smoothScroll";
import { yearsSince } from "@/shared/lib/time";
import { EMAIL_RE, copyText, downloadVCard, links, localTime, mailParts, prettyPhone } from "@/shared/lib/contact";

/** run: clicking the line runs that command. fill: clicking puts it in the input (needs an argument). */
export type Line = { kind: "in" | "out" | "err" | "accent" | "dim"; text: string; href?: string; run?: string; fill?: string };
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
const cmdLine = (text: string, command: string): Line => ({ kind: "out", text, run: command });

const DIRS: Record<string, string> = { about: "about", projects: "projects", journey: "timeline", terminal: "terminal", contact: "contact" };
const go = (id: string) => scrollToId(id);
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
        ...Object.entries(COMMANDS)
          .filter(([, c]) => c.group === g)
          .map(([k, c]): Line => {
            const needsArg = /<[^>]+>/.test(c.help) && !c.help.startsWith("tech");
            return { kind: "out", text: `  ${k.padEnd(12)} ${c.help}`, ...(needsArg ? { fill: `${k} ` } : { run: k }) };
          }),
      ]).concat(dim("click any line to run it · Tab completes · ↑/↓ history · Esc cancels · Ctrl+L clears"));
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
  projects: { help: "list projects", group: "work", run: () => [...projects.map((p) => cmdLine(`• ${p.id.padEnd(18)} ${p.name} — ${p.tagline}`, `project ${p.id}`)), dim("click one for details · or: project <id> · open <id> to jump")] },
  project: {
    help: "project <id> — full details",
    group: "work",
    run: ([id]) => {
      const p = projects.find((x) => x.id === id);
      if (!p) return [err("usage: project <id> — pick one:"), ...projects.map((x) => cmdLine(`  ${x.id}`, `project ${x.id}`))];
      return [accent(`${p.name} — ${p.tagline}`), ...out(`role   ${p.role}`, `stack  ${p.stack.join(", ")}`, ...p.highlights.map((h) => `  ▸ ${h}`)), cmdLine(`→ open ${p.id}  (scroll to it on the page)`, `open ${p.id}`)];
    },
  },
  open: {
    help: "open <project-id> — scroll to it",
    group: "work",
    run: ([id]) => {
      const p = projects.find((x) => x.id === id);
      if (!p) return [err(`not found: ${id ?? ""}. try 'projects'`)];
      // the project list may be filtered — show everything, then scroll once it has rendered
      window.dispatchEvent(new Event(SHOW_ALL_PROJECTS));
      setTimeout(() => go(`project-${p.id}`), 60);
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
        ...(hitP.length ? [accent(`projects (${hitP.length})`), ...hitP.map((p) => cmdLine(`  ${p.id.padEnd(18)} ${p.name}`, `project ${p.id}`))] : []),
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
      cmdLine("→ send   write me a message right here", "send"),
    ],
  },
  send: { help: "write me a message (guided)", group: "contact", run: () => ({ lines: [accent("new message — 4 quick questions · Esc or Ctrl+C to cancel")], ask: askName().ask }) },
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
  ls: { help: "list sections", group: "nav", run: () => [...Object.keys(DIRS).map((d) => cmdLine(`  ${d}/`, `cd ${d}`)), dim("click one to jump there")] },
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

/** First thing a visitor sees: what this is + a few things to click. */
export function welcome(): Line[] {
  return [
    accent(`Hi! You're inside ${profile.name.split(" ")[0]}'s machine.`),
    dim("Click a line below, type a command, or just ask in plain English (\"do you know react?\")."),
    cmdLine("  ▸ whoami       who is Abin, in one line", "whoami"),
    cmdLine("  ▸ projects     what I've built", "projects"),
    cmdLine("  ▸ skills       my tech stack", "skills"),
    cmdLine("  ▸ send         message me from here", "send"),
    cmdLine("  ▸ help         every command", "help"),
  ];
}

/* ---------- plain English: map a question to the right answer ---------- */
const TOPICS: { test: RegExp; reply: (q: string) => Line[] }[] = [
  {
    test: /\b(hire|hiring|job|role|available|availability|open to|notice|join|vacanc)/i,
    reply: () => [accent(`Yes — ${profile.availability}.`), ...(COMMANDS.contact.run([]) as Line[])],
  },
  { test: /\b(contact|email|mail|phone|call|reach|whatsapp|linkedin|number)\b/i, reply: () => COMMANDS.contact.run([]) as Line[] },
  { test: /\b(\.?net|dotnet|c#|csharp|asp|backend|api)\b/i, reply: () => COMMANDS.dotnet.run([]) as Line[] },
  { test: /\b(experience|years|work(ed)?|company|nira|job history)\b/i, reply: () => COMMANDS.experience.run([]) as Line[] },
  { test: /\b(project|built|build|portfolio|app)s?\b/i, reply: () => COMMANDS.projects.run([]) as Line[] },
  { test: /\b(study|studied|degree|college|education|b\.?tech)\b/i, reply: () => COMMANDS.education.run([]) as Line[] },
  { test: /\b(who|about|yourself|intro|introduce)\b/i, reply: () => [...(COMMANDS.whoami.run([]) as Line[]), ...(COMMANDS.about.run([]) as Line[])] },
];

/** "is you fit for react" → find a known skill in the question and answer with real data. */
function answer(q: string): Line[] | null {
  const lower = q.toLowerCase();
  const allSkills = skills.flatMap((g) => g.items);
  const words = lower.split(/[^a-z0-9.#+]+/).filter((w) => w.length > 1);
  const hit = allSkills.filter((sk) => {
    const k = sk.toLowerCase();
    return lower.includes(k) || words.some((w) => w.length > 2 && k.split(/[\s./-]+/).includes(w));
  });
  if (hit.length) {
    const used = projects.filter((p) => p.stack.some((s) => hit.some((h) => s.toLowerCase().includes(h.toLowerCase()) || h.toLowerCase().includes(s.toLowerCase()))));
    return [
      accent(`Yes — ${hit.slice(0, 4).join(", ")} ${hit.length > 1 ? "are" : "is"} in my stack.`),
      ...(used.length ? [dim(`used in ${used.length} project${used.length > 1 ? "s" : ""}:`), ...used.map((p) => cmdLine(`  ${p.id.padEnd(18)} ${p.name}`, `project ${p.id}`))] : []),
      dim(`${yearsSince()}+ years shipping React / React Native at work.`),
    ];
  }
  const t = TOPICS.find((x) => x.test.test(q));
  return t ? t.reply(q) : null;
}

export function runCommand(input: string): CommandResult {
  const [cmd, ...args] = input.trim().split(/\s+/);
  if (!cmd) return [];
  const c = COMMANDS[cmd.toLowerCase()];
  if (c) return c.run(args);
  const s = suggest(cmd.toLowerCase());
  // A typo of one word → suggest the command. Anything longer → treat it as a question.
  if (s && !args.length) return [err(`command not found: ${cmd}`), cmdLine(`→ did you mean '${s}'? (click to run)`, s)];
  const a = answer(input);
  if (a) return [dim("(you asked a question — here's what I've got)"), ...a];
  return [
    err(`I don't know '${input.trim()}' yet.`),
    dim("try one of these:"),
    cmdLine("  ▸ projects", "projects"),
    cmdLine("  ▸ skills", "skills"),
    cmdLine("  ▸ help", "help"),
  ];
}
