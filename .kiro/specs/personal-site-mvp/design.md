# Personal Site MVP — Design

## 1. Reference analysis: randyxchang.com

I fetched the live site and read its compiled stylesheet rather than eyeballing a screenshot. The extracted values:

```
--color-bg: #E4E0D9      /* warm sand, not white */
--color-text: #333       /* soft near-black, not #000 */
--color-text-muted: #6b6660
--color-border: #c9bfaf  /* warm, low-contrast rule */
--font-serif: "Iowan Old Style", Palatino, serif
html { font-size: 75% }        /* deliberately small base */
main { max-width: 65ch; padding: 120px 50px }
a  { border-bottom: 1px solid var(--color-border) }
a:hover { border-bottom-color: var(--color-text) }
border-radius: 0                /* stated explicitly, everywhere */
@media (prefers-reduced-motion: reduce) { /* honoured */ }
```

### Principles worth taking

1. **Warm, not white.** The background is a paper tone. It removes the clinical feel instantly.
2. **Soft black.** `#333`, never `#000`. Lower contrast reads calmer over long passages.
3. **Measure bound to the font**, not to a pixel guess.
4. **Whitespace is the layout.** 120px of top padding does more than any decorative element.
5. **Underlines are a low-contrast rule that darkens on hover.** Understated, and hover feels responsive without moving anything.
6. **Zero radius, zero shadow.** Nothing floats. Everything sits on the page.
7. **Small type.** Confidence, not shouting.
8. **Lowercase navigation.** Personal register, not corporate.
9. **A nearly flat type scale** — h1 is only ~2.5× body, everything at weight 400.

### Deliberate departures

| Reference | This site | Why |
| --- | --- | --- |
| Serif body | Sans body, mono for metadata | Requested; suits CS/maths content |
| Light only | Light + dark | Requested |
| Sand `#E4E0D9` | Warmer, lighter off-white | Monochrome-leaning was requested |
| Base 12px | Base 16px, small *steps* | 12px hurts on large displays; calmness comes from the scale, not from shrinking the root |
| 65ch offset column | Centred, 700–900px | Requested |
| 10 nav links | 2 | Site is deliberately small |

The through-line: **content is the design.** Everything decorative is subtracted rather than added.

## 2. Design system

### 2.1 Colour

Monochrome with a warm cast. One accent, used for exactly two things: the focus ring and the current-page marker. It never appears as decoration.

**Two text levels, not three.** A third `--text-faint` was specified, built, and then removed. Measured, it came out at ~3.8:1 — below AA — and a version raised to pass AA landed at 4.96:1, within a hair of `--text-muted` at 5.76:1. So it bought no visible hierarchy while standing as a permanent invitation to put sub-AA text on the page. Hierarchy comes from position, size and font family instead. The years and taglines in the project index use `--text-muted` and are mono and small, which separates them from titles perfectly well.

**Light**
| Token | Value | Role |
| --- | --- | --- |
| `--bg` | `#fbfaf8` | warm off-white page |
| `--bg-subtle` | `#f3f1ec` | inline code |
| `--text` | `#1c1b19` | primary |
| `--text-muted` | `#65635d` | secondary prose, descriptions, metadata |
| `--rule` | `#e4e1da` | hairlines, default underlines |
| `--rule-strong` | `#b9b5ac` | hovered underlines |
| `--accent` | `#8a4b2f` | focus ring, current marker |

**Dark**
| Token | Value |
| --- | --- |
| `--bg` | `#121211` |
| `--bg-subtle` | `#1b1b19` |
| `--text` | `#eae7e0` |
| `--text-muted` | `#a5a29a` |
| `--rule` | `#2a2926` |
| `--rule-strong` | `#4d4a44` |
| `--accent` | `#cf9066` |

Contrast, computed rather than eyeballed:

| Pair | Light | Dark |
| --- | --- | --- |
| `--text` on `--bg` | 16.50:1 | 15.18:1 |
| `--text-muted` on `--bg` | 5.76:1 | 7.35:1 |
| `--accent` on `--bg` | 6.44:1 | 6.99:1 |

Every colour carrying text clears AA for body size. The accent is well past the 3:1 needed for a non-text focus indicator.

### 2.2 Typography

Two families, self-hosted at build time through Astro's Fonts API. No third-party request, and no FOUT-driven layout shift because Astro generates a metric-matched fallback automatically.

| Family | Provider | Use | Weights |
| --- | --- | --- | --- |
| Inter | `fontsource` | all prose and UI | 400, 500 |
| IBM Plex Mono | `fontsource` | years, tags, labels, code | 400 |

Subset `latin` only. Only the sans is preloaded.

**Scale** — 16px root, modest steps, `clamp()` only where a fluid step earns it.

```
--step--1: 0.8125rem   /* 13px — metadata, mono labels */
--step-0:  1rem        /* 16px — body */
--step-1:  1.0625rem   /* 17px — long-form prose */
--step-2:  1.1875rem   /* 19px — h3 */
--step-3:  1.4375rem   /* 23px — h2 */
--step-4:  clamp(1.75rem, 1.5rem + 1.1vw, 2.125rem)  /* h1 */
```

Line heights: `1.2` headings, `1.55` UI, `1.72` long-form prose. Headings sit at weight 500, never 700 — heavy weights are the loudest thing on a minimal page.

### 2.3 Spacing

One scale, exposed as tokens so vertical rhythm is consistent rather than ad-hoc:

```
--space-2xs: 0.25rem   --space-xs: 0.5rem    --space-s: 0.75rem
--space-m:   1rem      --space-l:  1.5rem    --space-xl: 2.5rem
--space-2xl: 4rem      --space-3xl: 6rem
```

Section separation is `--space-3xl` on desktop, stepping down to `--space-2xl` on mobile. Whitespace scales *down* on small screens, because the viewport edge already provides separation there.

### 2.4 Layout

```
--measure: 44rem   /* 704px */
--gutter:  clamp(1.25rem, 5vw, 2.5rem)
```

**One width for everything.** The first draft had two — a narrower measure for prose, a wider one for index lists — on the reasoning that reading and scanning are different problems. In practice that broke something more valuable: with two widths, the header brand and the article `h1` no longer share a left edge, because both columns are centred but at different sizes. That misalignment shows on every page and is impossible to unsee once noticed.

So: one 704px column, used by the header, the footer, the index lists and the prose alike. Every left edge on every page lines up exactly. At 704px the prose measure lands near 74 characters, inside the comfortable reading range, and inside the requested 700–900px band. Where a shorter measure genuinely helps — the homepage introduction, project descriptions — the individual element constrains itself rather than the column changing.

`<main>` carries the gutter but no width; content constrains itself with `.shell`. That is what lets the case study place its contents rail in the margin without needing a second layout component.

### 2.5 Interaction

- Links: `border-bottom: 1px solid var(--rule)` → `var(--rule-strong)` on hover. No `text-decoration`, no colour change, no movement.
- Transitions: `border-color` / `background-color` / `color` only, `120ms`, only on interactive elements. Nothing animates on page load.
- Focus: `outline: 2px solid var(--accent); outline-offset: 3px` on `:focus-visible`.
- `prefers-reduced-motion: reduce` collapses all transition durations.

## 3. Information architecture

```
/                        homepage
/about                   who I am
/projects                project index (list)
/projects/[...id]        project case study   ← generated from the `projects` collection
/404                     not found
/sitemap.xml             generated endpoint
/robots.txt              static
```

`/projects/badminton-smash-calculator` is not a bespoke page — it is the first entry in the collection, resolved by the dynamic route. That is what makes FR4.3 true by construction rather than by discipline.

## 4. Content architecture

```
src/content/projects/
├── badminton-smash-calculator.md
└── _template.md            ← excluded from the glob by the `!**/_*.md` pattern
```

```ts
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: ['**/*.md', '!**/_*.md'] }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),      // "physics + software"
    description: z.string(),  // meta description
    year: z.string(),         // string: supports "2026" and "2025–2026"
    status: z.enum(['active', 'complete', 'paused']).default('active'),
    featured: z.boolean().default(false),   // → homepage
    order: z.number().default(0),
    stack: z.array(z.string()).default([]),
    links: z.array(z.object({ label: z.string(), href: z.url() })).default([]),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});
```

Reasoning behind the shape:
- `year` is a **string**, so `"2025–2026"` never forces a schema migration.
- `featured` drives the homepage — promoting a project is a one-word frontmatter edit.
- `links` is an array rather than named `repo`/`demo` fields, so adding a "paper" or "video" link needs no schema change.
- `_template.md` is excluded by glob negation, giving a committed, always-valid starting point for the next project without it appearing on the site.

## 5. Component architecture

Flat and small. Nothing abstracted before it has two call sites.

```
src/
├── components/
│   ├── BaseHead.astro     SEO, meta, fonts, favicons
│   ├── ThemeInit.astro    is:inline blocking script (no flash)
│   ├── ThemeToggle.astro  the only interactive component
│   ├── SiteHeader.astro   brand + nav, aria-current
│   ├── SiteFooter.astro
│   └── ProjectRow.astro   one row of a project list — used by /projects and /
├── content.config.ts
├── content/projects/
├── layouts/
│   └── BaseLayout.astro   html shell, skip link, header, main, footer
├── lib/
│   ├── site.ts            single source of site metadata + nav table
│   ├── projects.ts        typed queries, draft filtering, sort order
│   └── format.ts          date formatting
├── pages/
│   ├── index.astro
│   ├── about.astro
│   ├── projects/index.astro
│   ├── projects/[...id].astro   route + case-study presentation
│   ├── 404.astro
│   └── sitemap.xml.ts
└── styles/
    ├── tokens.css
    └── global.css
```

A planned `ProjectLayout.astro` was dropped. It would have had exactly one caller, so it added an indirection without removing any duplication; the case-study presentation lives in the route that owns it. If a second long-form content type appears, that's the moment to extract it.

### Two details worth calling out

**`currently` is a `<dl>`.** Label/value pairs are exactly what a description list is for, and it produces better semantics than three stacked headings. Rendered as a two-column grid: `dt` in mono, `dd` in prose.

**The case study has a CSS-only contents rail.** `render()` returns `headings`; depth-2 headings become a `<nav aria-label="Contents">` that is `position: sticky` in the right margin at `≥ 78rem` and `display: none` below that. No scroll-spy, no JavaScript, no layout shift — the prose column stays aligned with the header because the rail lives in a `1fr | measure | 1fr` grid whose middle track is exactly `--measure`. It's supplementary navigation (every heading is already in the document), so hiding it on narrow viewports costs nothing. It only renders when there are more than two sections.

One correction found during verification: the rail was initially first in the DOM, which meant a screen reader announced nine section links before the page title. The article `header` now sits *above* the grid and only the prose and the rail are inside it, giving a reading order of h1 → metadata → contents → prose. Grid placement is explicit, so the visual result is unchanged.

### `lib/projects.ts`

Wraps `getCollection()` so draft filtering and sort order are defined once:

```ts
const isVisible = ({ data }) => import.meta.env.PROD ? !data.draft : true;
getProjects()               // year desc, then order, then title
getFeaturedProjects(limit?)
```

Draft filtering is `PROD`-aware: drafts are visible in `dev`, absent from the production build.

## 6. Theme implementation

Three pieces, roughly 400 bytes of shipped JavaScript.

**1. CSS — works with no JS at all.**

```css
:root { color-scheme: light; /* light tokens */ }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) { color-scheme: dark; /* dark tokens */ }
}
:root[data-theme='dark'] { color-scheme: dark; /* dark tokens */ }
```

The `:not([data-theme='light'])` guard is what lets an explicit light choice beat a dark OS. With JavaScript disabled the media query alone produces the right theme, so FR6.4 holds.

**2. `ThemeInit.astro` — `is:inline` in `<head>`, before any body markup.** Reads `localStorage.theme` and sets `data-theme` on `<html>`. Inline and synchronous, so it runs before first paint — no flash. Wrapped in `try/catch` because `localStorage` throws in some privacy modes.

**3. `ThemeToggle.astro` — a real `<button>`.** Toggles the resolved theme, writes `localStorage`, updates its accessible name ("Switch to dark theme" / "Switch to light theme"). Keyboard-operable for free because it is a button, not a styled div. `aria-pressed` is deliberately avoided: the initial state is "follow system", which is not a binary pressed state.

Both theme glyphs are inline SVG rendered at build time, with CSS switching which one is visible. That means the icon is correct on first paint even before the toggle's module JS loads.

## 7. Responsive behaviour

Mobile-first, two breakpoints.

| | `< 40rem` (phone) | `≥ 40rem` | `≥ 78rem` |
| --- | --- | --- | --- |
| Gutter | `1.25rem` | fluid | `2.5rem` |
| Header | brand row, nav row below | single row, nav right | same |
| Section gap | `--space-2xl` | `--space-3xl` | `--space-3xl` |
| `ProjectRow` | stacked, meta below | grid: content \| year | same |
| Prose body | `--step-0` | `--step-1` | `--step-1` |
| Contents rail | hidden | hidden | sticky right margin |

The mobile layout is a genuine rework, not a shrink: the header splits into two rows so the links keep comfortable tap targets, project rows reflow so the year sits below the title rather than being squeezed beside it, and section spacing tightens because a 375px viewport does not need 96px of air. Body text size never shrinks.

No hamburger menu. Two links fit. A hamburger would add JavaScript, a focus trap, and an ARIA contract to hide two words.

## 8. Accessibility, performance, SEO

### Accessibility
| Requirement | Implementation |
| --- | --- |
| Skip link | First focusable element, hidden until focused, targets `#main` |
| Landmarks | `<header>`, `<nav aria-label="Primary">`, `<main id="main">`, `<footer>` |
| Headings | Exactly one `h1`; no level skipped |
| Current page | `aria-current="page"` plus a visual marker |
| Focus | `:focus-visible` → 2px `--accent` outline, 3px offset |
| Dates | `<time datetime="YYYY-MM-DD">` with human-readable text |
| Theme button | Real `<button>`, dynamic accessible name, visually-hidden label |
| Reduced motion | Global transition suppression |
| Contrast | AA for all read text; `--text-faint` restricted per §2.1 |
| Decorative glyphs | `aria-hidden="true"` |

### Performance
- Static output, every route prerendered.
- Shipped JS: the inline theme init plus the toggle handler — **430 bytes total**, and Astro inlines the toggle into the HTML, so there is no JavaScript request at all.
- Runtime dependencies: 1 (`astro`). `@astrojs/check` and `typescript` were added as **devDependencies** so the TypeScript in `.astro` files is actually verified rather than assumed; neither ships.
- Fonts: self-hosted woff2, `latin` subset, metric-matched fallbacks → no CLS, no third-party connection.
- Shiki emits inline styles only — no highlighting stylesheet, no client JS.
- No images beyond favicons, so no image pipeline needed yet.

### SEO
- `site` set in `astro.config.mjs` (**placeholder domain — needs the real one**), enabling absolute URLs.
- `BaseHead.astro`: templated `<title>` (bare name on `/`), description, canonical from `Astro.url`, Open Graph, `twitter:card=summary`.
- `sitemap.xml` as a static endpoint that enumerates static routes and iterates the collection, with `lastmod` from each project's `updated` date.

**Why not `@astrojs/sitemap`:** it pulls in `sitemap` + `zod` to produce a handful of URLs. A ~30-line endpoint gives the same output, zero dependencies, and control over `lastmod` sourced from content. For a site this size that's the simpler and more correct call.

- No OG image in the MVP — that needs `satori` + `sharp`. Deferred deliberately rather than shipped as a broken tag.

## 9. Seams for deferred features

| Feature | Seam already in place |
| --- | --- |
| Command palette | `lib/site.ts` holds the route table; `lib/projects.ts` produces a typed entry list. Palette = one component + one endpoint. |
| Keyboard shortcuts | Routes are already static strings in one module. |
| Search | `sitemap.xml.ts` establishes the "endpoint that iterates collections" pattern to copy. |
| Random | Needs only the existing project list plus one endpoint. |
| Interactive simulation | The case study has a marked insertion point; drop an island in with a `client:visible` directive. |
| MDX (needed to embed that island in prose) | `npm i @astrojs/mdx`, widen the glob to `**/*.{md,mdx}`. No schema or route change. |
| Maths typesetting | Sätteri means no remark-math. Either add `@astrojs/markdown-remark` + `unified()`, or render KaTeX at build time in a component. Decision deferred until there's real maths to set. |
| OG images | `fontData` + `experimental_getFontFileURL()` from `astro:assets` are available because fonts are already Astro-managed. |

## 10. Risks

| Risk | Mitigation |
| --- | --- |
| `compressHTML: 'jsx'` silently eats spaces between inline elements | Review rendered output for templates with adjacent inline elements; add `{" "}` |
| Rust compiler rejects unclosed tags | Build after every phase, not at the end |
| Glob negation (`!**/_*.md`) unsupported by the loader | Verify at build; fall back to `draft: true` on the template |
| Fontsource download fails in a sandboxed build | Fall back to the system stack (one config change); flag rather than ship a broken font |
| Placeholder domain leaks into production | Marked `TODO` in config and listed in the handover notes |
