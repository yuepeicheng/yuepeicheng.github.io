# Personal Site MVP — Requirements

## 0. Context: what already exists

Verified by inspection, not assumption:

| Item | Finding |
| --- | --- |
| Framework | Astro `7.2.9` (installed and confirmed) |
| Language | TypeScript, `astro/tsconfigs/strict` |
| Config | `astro.config.mjs` was empty (`defineConfig({})`) |
| Source | Single file: `src/pages/index.astro` (untouched minimal template) |
| Dependencies | Exactly one: `astro`. No integrations installed |
| Baseline build | `astro build` succeeded, 1 page, ~157ms |
| Node | `>=22.12.0` |

### Astro 7 facts that constrain the design

Checked against the v7 docs, because v7 changed relevant defaults:

1. **`compressHTML` defaults to `'jsx'`** — whitespace between adjacent inline elements is stripped like React. Intentional spaces need an explicit `{" "}`.
2. **The Rust compiler is the only compiler** and is strict: every non-void tag must be closed; invalid nesting is no longer auto-corrected.
3. **Markdown renders through Sätteri**, not remark/rehype. `@astrojs/markdown-remark` is not installed. Any feature that would have been a remark plugin must be solved another way.
4. **Content collections** use `src/content.config.ts`, `glob()` from `astro/loaders`, `z` from `astro/zod` (Zod 4 — `z.url()`, not `z.string().url()`).
5. **The Fonts API is stable** (`fonts: [...]` + `<Font />` from `astro:assets`). Fonts download at build time, are served from `_astro/fonts`, and get automatically generated metric-matched fallbacks.
6. **Shiki dual themes** are configured via `markdown.shikiConfig.themes`, styled through `.astro-code` (not `.shiki`) with `--shiki-light` / `--shiki-dark`.

## 1. Goal

A minimalist personal website for **Peicheng Yue** that reads as understated and text-first, and rewards inspection with evidence of careful engineering. Simplicity is the point, not a limitation.

Success is a visitor thinking *"this looks incredibly simple"* and then, on closer look, *"this is actually very well engineered."*

## 2. Scope

This is a **CS site, not a blog.** There is no writing section and no experiments section.

### In scope

- Routes: `/`, `/about`, `/projects`, `/projects/[...id]`, `/404`, `/sitemap.xml`, `/robots.txt`
- Navigation and footer
- A `projects` content collection; the Badminton Smash Calculator is its first entry
- Light/dark mode: system preference, manual override, persistence, no flash
- Responsive design, deliberately reworked for mobile rather than scaled down
- Basic SEO: titles, descriptions, canonical, Open Graph, sitemap, robots.txt
- Accessibility as a first-class requirement

### Explicitly out of scope

Writing/blog · experiments · command palette · keyboard shortcuts · search · random discovery · RSS · OG image generation · view transitions · maths typesetting

The MVP must leave clean seams for the deferred *technical* features (see `design.md` §9) without building them.

## 3. Functional requirements

### FR1 — Homepage
1. Name and a short discipline line, set as quiet type — not a hero banner.
2. A short first-person introduction.
3. Sections: `currently`, `selected projects`, `elsewhere`/footer.
4. `selected projects` is generated from the content collection. Adding or promoting a project must never require editing the homepage.
5. No giant heading, gradient, blob, stock image, skill bar, or percentage chart.

### FR2 — Navigation
1. Name (home link) plus lowercase links: `about`, `projects`. Nothing more.
2. The current section is marked programmatically and visually (`aria-current="page"`).
3. Zero JavaScript. On mobile the links stay visible — no hamburger, no drawer.

### FR3 — About page
First-person prose plus interests. Every fact not supplied by the user appears as an obvious `[TODO: ...]` placeholder. **No invented biography.**

### FR4 — Projects
1. `/projects` is a text list, not a card grid: title, tagline, year.
2. Every row links to a detail page.
3. All metadata comes from the content file. No duplication in components.
4. Adding a project is one Markdown file and nothing else.

### FR5 — Badminton Smash Calculator page
1. Case-study structure: Overview · Motivation · Problem · Mathematical model · Physics · Implementation · Challenges · Results · Lessons learned · Links.
2. Only facts the user supplied are stated: video analysis, physics, aerodynamic drag, mathematical modelling, software engineering, a Spring Boot backend, leaderboard/progression, and a researched mathematical model of shuttlecock motion.
3. **No invented numbers, metrics, benchmarks, or specifications.** Every unsupplied detail is a marked placeholder.
4. An obvious insertion point for a future interactive simulation.

### FR6 — Theme
1. Follows `prefers-color-scheme` until the visitor chooses.
2. A manual toggle persists the choice in `localStorage`.
3. **No flash of the wrong theme** — resolved before first paint by a blocking inline script.
4. Works without JavaScript: no-JS visitors get the correct system theme from CSS alone.
5. The control is small and quiet.

### FR7 — SEO
Per-page title and description, canonical URL, Open Graph tags, generated `sitemap.xml`, `robots.txt`. No keyword stuffing.

## 4. Non-functional requirements

### NFR1 — Performance
- Zero client JavaScript on every route **except** the theme control (target < 1 KB).
- No new *runtime* npm dependency. Runtime dependency count stays at 1 (`astro`). Dev-only tooling is permitted where it verifies something.
- Fully static output; no third-party network requests at runtime (fonts self-hosted).
- No layout shift from font loading.

### NFR2 — Accessibility
- Semantic landmarks, exactly one `h1` per page, no skipped heading levels.
- Skip-to-content link.
- Every interactive element reachable and operable by keyboard.
- Visible `:focus-visible` styling; browser outlines replaced, never merely removed.
- Body text meets WCAG AA (≥ 4.5:1); secondary text verified, not assumed.
- `prefers-reduced-motion: reduce` disables transitions.

> Full WCAG conformance can't be established by code review alone — it needs testing with real assistive technology. This spec targets the mechanical requirements.

### NFR3 — Maintainability
- Content separated from presentation. Adding a project = adding one file.
- No abstraction beyond what two or more call sites justify.
- Design tokens live in exactly one place.

### NFR4 — Visual restraint
Prohibited unless explicitly requested later: animated gradients, particles, custom cursors, 3D, glassmorphism, glowing borders, large shadows, heavy border radius, dashboard layouts, icon grids, stock photography, fabricated testimonials or statistics, progress/skill bars, page-load animations.

## 5. Content the user must supply

Implementation uses marked placeholders for all of these:

- Production domain (needed for canonical URLs and the sitemap)
- GitHub / other profile links, contact address
- Homepage introduction wording
- `currently` items
- About-page prose
- All Badminton Smash Calculator specifics: motivation, model, results, links
- Any second project

## 6. Acceptance criteria

1. `astro build` completes with no errors.
2. All routes render and are reachable by link.
3. Built HTML contains no `<script>` other than the theme init and toggle.
4. Hard-reloading in dark mode produces no light flash.
5. With JavaScript disabled the site is fully navigable and correctly themed to system preference.
6. Every page is fully operable via keyboard, with visible focus at all times.
7. No page contains a fact about Peicheng Yue that he did not supply.
