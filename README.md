# ~/workspace — Abin Mathew's portfolio

Cinematic developer-workspace portfolio: 3D CSS laptop hero, live terminal, changelog-style journey.
React 19 · TypeScript · Tailwind CSS v4 · Motion (LazyMotion) · Vite.

## Run
    npm install
    npm run dev        # local
    npm run build      # type-check + production build → dist/

Contact form sends straight to the inbox in `src/content/profile.ts` via FormSubmit (free, no backend).
**One-time:** the first message sends you an "Activate Form" email — click it. Until then, visitors get
one-tap Gmail / Outlook / WhatsApp buttons instead, so nothing is ever a dead end.
Optional: put the alias FormSubmit gives you (or a Formspree URL) in `VITE_CONTACT_ENDPOINT` — see `.env.example`.

## Edit content (no component changes needed)
| What | File |
|---|---|
| Name, role, contact, skills, job, impact, .NET work | `src/content/profile.ts` |
| Projects (add `preview` screenshots in `public/projects/`) | `src/content/projects.ts` |
| Journey releases (v0.1 → now) | `src/content/journey.ts` |
| Photos | `public/me/avatar.webp`, `public/me/portrait.webp` |

Every "years" number is computed from the job `start` date — nothing to update yearly.

## Structure (feature-first)
    src/
      app/            App shell: LazyMotion, toast provider, section order
      content/        all text/data + types (single source of truth)
      features/
        workspace/    hero scene, laptop screen (site + terminal tabs)
        laptop/       CSS 3D laptop, fixed-size screen viewport
        scene/        stars, light beams, floating shards
        about/        Where I work: RoleHero (role + photo in one scene), ExperienceIDE, SkillMarquee
        projects/     project showcase
        journey/      changelog: ReleaseTrack + ReleaseNotes
        terminal/     TerminalView (reusable), commands, section
        contact/      ContactActions + ContactForm
        nav/ boot/ desktop/
      shared/
        theme/        theme.css (values) + index.ts (color, tone, font, ACCENT) — see "Theme"
        ui/           Tag, PulseDot, CountUp, Icon, Toast, SectionLabel, GlowRing…
        lib/          cn, time (years since start), motion presets, contact adapter
        hooks/        useMediaQuery, usePauseOffscreen

## Theme (colors + fonts) — one folder: `src/shared/theme/`
| File | What it holds |
|---|---|
| `theme.css` | the **values**: brand colors, text, surfaces, laptop metal, font URL + families. Change here → whole site follows. |
| `index.ts` | the **one import** for components: `color`, `tone`, `mix`, `font`, `ACCENT`, `accentAt` |
| `applyTheme.ts` | copies the theme into the browser bar color + favicon at startup |

Token names are **roles**, not hues. Colors follow the **Paletton** method: one base hue,
a scheme on the color wheel, and the same shade ramp for each hue.
Scheme now: **triad** around Electric Cobalt → Acid Lime + Electric Violet.

| Role | Now | Used for |
|---|---|---|
| `primary` / `-soft` / `-dim` | Acid Lime `#B6FF00` | buttons, active states, highlights (~10%) |
| `accent` / `-soft` / `-text` / `-dim` | Electric Cobalt `#1F4FFF` | glow, structure, borders (~30%) |
| `tertiary` / `-soft` | Electric Violet `#B44DFF` | rare spark: one project, one release |
| `void` … `line` | midnight black, cobalt-tinted | surfaces (~60%) |

Fonts follow NN/g "Pairing Typefaces": one job per face, hierarchy by weight.

| Class | Face | Job |
|---|---|---|
| `font-display` (+ all `h1`–`h4`) | Space Grotesk | headings, big numbers — never body |
| `font-sans` (default) | Inter, `cv05`+`cv08` so 1 / I / l differ | all body text |
| `font-mono` | JetBrains Mono | code, terminal, labels |

Rules:
- Classes: `bg-primary`, `text-accent-text`, `border-line`, `font-mono` …
- Inline styles: `import { color, tone } from "@/shared/theme"` → `style={{ background: tone("primary", 20) }}`
- Never write a hex code or a font name in a component.
- New color token: add it to `theme.css` **and** to `TOKENS` in `index.ts` (dev console warns if they differ).

## Performance notes
- `m` components + `LazyMotion(domAnimation)` instead of full `motion` (~13 kB gzip less).
- Looping CSS animations pause when their section is off screen (`usePauseOffscreen` → `.paused`).
- No blur filters on moving elements; gradients instead. Counters/typing use motion values (no re-render per frame).
- Images are small WebP files; respects `prefers-reduced-motion`.
