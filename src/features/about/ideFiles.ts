import { experience, profile } from "@/content/profile";
import { durationSince, monthLabel } from "@/shared/lib/time";

// Turns my resume content into "source files" for the experience editor.
// Pure data → easy to test, no JSX here.

export type Tok = { t: string; c?: "kw" | "str" | "cm" | "doc" | "ty" | "num" | "fn" | "h" | "pun" };
export type CodeLine = Tok[];
export type Lang = "ts" | "cs" | "md" | "json";
export type IdeFile = { id: string; name: string; dir: "" | "frontend" | "backend"; lang: Lang; lines: CodeLine[] };

const t = (text: string, c?: Tok["c"]): Tok => ({ t: text, c });
const kebab = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const camel = (s: string) => kebab(s).replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

/** Word-wrap prose for comments. */
function wrap(text: string, width = 64) {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(/\s+/)) {
    if ((line + " " + w).trim().length > width) { out.push(line.trim()); line = w; }
    else line += " " + w;
  }
  if (line.trim()) out.push(line.trim());
  return out;
}

const strArray = (items: string[], indent: string): CodeLine[] => [
  ...items.map((s, i) => [t(indent), t(`"${s}"`, "str"), t(i < items.length - 1 ? "," : "", "pun")]),
];

export function buildFiles(): IdeFile[] {
  const job = experience[0];
  const files: IdeFile[] = [];

  // README.md — the role at a glance
  files.push({
    id: "readme",
    name: "README.md",
    dir: "",
    lang: "md",
    lines: [
      [t(`# ${job.title}`, "h")],
      [],
      [t(`**${job.company}**`, "ty"), t(` · ${job.place}`)],
      [t(`${monthLabel(job.start)} → present · `), t(durationSince(job.start), "num")],
      [],
      ...wrap(profile.summary, 68).map((l) => [t(l)]),
      [],
      [t("## In this repo", "h")],
      [t("- "), t("frontend/", "kw"), t("  what I ship on web + mobile")],
      [t("- "), t("backend/", "kw"), t("   the .NET APIs behind them")],
      [],
      [t("> open any file on the left →", "cm")],
    ],
  });

  // frontend/*.ts — one file per focus area
  for (const imp of job.impact) {
    files.push({
      id: kebab(imp.title),
      name: `${kebab(imp.title)}.ts`,
      dir: "frontend",
      lang: "ts",
      lines: [
        [t(`// ${imp.title}`, "cm")],
        [t("/**", "cm")],
        ...wrap(imp.text).map((l) => [t(" * ", "cm"), t(l, "doc")]),
        [t(" */", "cm")],
        [t("export const ", "kw"), t(camel(imp.title), "fn"), t(": ", "pun"), t("FocusArea", "ty"), t(" = {", "pun")],
        [t("  area: "), t('"frontend"', "str"), t(",", "pun")],
        [t("  stack: ["), ],
        ...strArray(imp.tags, "    "),
        [t("  ],", "pun")],
        [t("  status: "), t('"in production"', "str"), t(",", "pun")],
        [t("};", "pun")],
      ],
    });
  }

  // backend/*.cs — my .NET work as XML doc comments on a real-looking controller
  if (job.backend) {
    const b = job.backend;
    files.push({
      id: "controller",
      name: "AttendanceController.cs",
      dir: "backend",
      lang: "cs",
      lines: [
        [t("/// <summary>", "cm")],
        ...wrap(b.summary, 62).map((l) => [t("/// ", "cm"), t(l, "doc")]),
        [t("///", "cm")],
        ...b.points.flatMap((p) => wrap(p, 60).map((l, i) => [t(`/// ${i ? "  " : "• "}`, "cm"), t(l, "doc")])),
        [t("/// </summary>", "cm")],
        [t("[ApiController]", "ty")],
        [t("[Route(", "ty"), t('"api/v1/attendance"', "str"), t(")]", "ty")],
        [t("public class ", "kw"), t("AttendanceController", "ty"), t("(IAttendanceService svc) : "), t("ControllerBase", "ty")],
        [t("{", "pun")],
        [t("    "), t("[Authorize(Roles = ", "ty"), t('"Teacher,Admin"', "str"), t(")]", "ty")],
        [t("    "), t('[HttpGet("{classId}")]', "ty")],
        [t("    "), t("public async ", "kw"), t("Task<IActionResult> ", "ty"), t("Get", "fn"), t("(Guid classId, [FromQuery] PageQuery page)")],
        [t("    {", "pun")],
        [t("        "), t("var ", "kw"), t("tenantId = User."), t("GetTenantId", "fn"), t("();")],
        [t("        "), t("var ", "kw"), t("result = "), t("await ", "kw"), t("svc."), t("GetAsync", "fn"), t("(tenantId, classId, page);")],
        [t("        "), t("return ", "kw"), t("result "), t("is null", "kw"), t(" ? "), t("NotFound", "fn"), t("() : "), t("Ok", "fn"), t("(result);")],
        [t("    }", "pun")],
        [t("}", "pun")],
      ],
    });
    files.push({
      id: "stack",
      name: "stack.json",
      dir: "backend",
      lang: "json",
      lines: [
        [t("{", "pun")],
        [t('  "runtime": '), t('".NET / ASP.NET Core"', "str"), t(",", "pun")],
        [t('  "language": '), t('"C#"', "str"), t(",", "pun")],
        [t('  "uses": [', "pun")],
        ...strArray(b.tags.filter((x) => x !== "C#"), "    "),
        [t("  ]", "pun")],
        [t("}", "pun")],
      ],
    });
  }
  return files;
}

export const LANG_LABEL: Record<Lang, string> = { ts: "TypeScript", cs: "C#", md: "Markdown", json: "JSON" };
