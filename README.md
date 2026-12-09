# ~/workspace — Abin Mathew's portfolio

Cinematic developer-workspace portfolio: 3D CSS laptop hero, live terminal, changelog-style journey.
React 19 · TypeScript · Tailwind CSS v4 · Motion (LazyMotion) · Vite.

## Run
    npm install
    npm run dev        # local
    npm run build      # type-check + production build → dist/

Optional: copy `.env.example` to `.env` and set `VITE_CONTACT_ENDPOINT` (e.g. a Formspree URL)
so the contact form sends straight to your inbox. Without it, the form opens the visitor's mail app.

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
        about/        Where I work: JobCard, PortraitCard, ImpactCard, DotnetCard, SkillMarquee
        projects/     project showcase
        journey/      changelog: ReleaseTrack + ReleaseNotes
        terminal/     TerminalView (reusable), commands, section
        contact/      ContactActions + ContactForm
        nav/ boot/ desktop/
      shared/
        ui/           Tag, PulseDot, CountUp, Icon, Toast, SectionLabel, accent colors…
        lib/          cn, time (years since start), motion presets, contact adapter
        hooks/        useMediaQuery, usePauseOffscreen

## Theme (colors + fonts) — one file
Everything visual comes from **`src/shared/styles/theme.css`**:
- brand colors (blue ↔ orange, purple ↔ yellow), text, surfaces, laptop metal
- the font URL and the two font families

Change a value there and the whole site follows — Tailwind classes, inline glows,
the laptop, terminal, cards, the browser theme color and the favicon (`src/shared/theme/applyTheme.ts`).
In code, never write hex: use classes (`bg-panel`, `text-orange`) or `var(--color-*)`;
for a color at some opacity in inline styles use `tone("orange", 20)` from `src/shared/ui/accent.ts`.

## Performance notes
- `m` components + `LazyMotion(domAnimation)` instead of full `motion` (~13 kB gzip less).
- Looping CSS animations pause when their section is off screen (`usePauseOffscreen` → `.paused`).
- No blur filters on moving elements; gradients instead. Counters/typing use motion values (no re-render per frame).
- Images are small WebP files; respects `prefers-reduced-motion`.
