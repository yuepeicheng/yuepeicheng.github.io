# development notes

Working notes for maintaining this site: commands, how content is added, code layout, and design decisions.

Astro, TypeScript, and CSS. No UI framework, no CSS framework, one runtime dependency.

Every page ships **430 bytes of JavaScript**: an inline script that resolves the theme before first paint, and the theme toggle's click handler. Everything else is static HTML and CSS.

## Commands

```sh
npm run dev      # dev server on :4321
npm run build    # astro check && astro build
npm run check    # type-check .astro and .ts files
npm run preview  # serve the production build
```

`npm run dev -- --background` runs the server in the background; manage it with `astro dev stop`, `astro dev status`, `astro dev logs`.

## Adding a project

One file. Copy the template, drop the leading underscore:

```sh
cp src/content/projects/_template.md src/content/projects/my-project.md
```

Fill in the frontmatter, set `draft: false`, and it appears on `/projects`, gets a page at `/projects/my-project`, and lands in `sitemap.xml`. Set `featured: true` to pin it to the top of the index, ahead of newer work. Anything in `links` renders beside the title. No component, route, or config needs touching.

`_`-prefixed files are excluded by the glob pattern in `src/content.config.ts`, which is how the template stays in the repo without appearing on the site.

Drafts are visible in `npm run dev` and excluded from production builds.

## Layout of the code

```
src/
├── components/     BaseHead, ThemeInit, ThemeToggle, SiteHeader, SiteFooter, ProjectRow
├── content/
│   └── projects/   Markdown case studies (+ _template.md)
├── content.config.ts   collection schema
├── layouts/
│   └── BaseLayout.astro
├── lib/
│   ├── site.ts     name, description, nav route table, profile links
│   ├── projects.ts collection queries, draft filtering, sort order
│   └── format.ts   date formatting
├── pages/
│   ├── index.astro           landing page — wordmark + the ways in
│   ├── about.astro
│   ├── projects/index.astro  project index
│   ├── projects/[...id].astro  case study — route + presentation
│   ├── 404.astro
│   └── sitemap.xml.ts        generated from the route table + collection
└── styles/
    ├── tokens.css  every design token, both themes
    └── global.css  reset, base elements, prose, utilities
```

Two rules keep this navigable:

- **Content never lives in a component.** Adding a project is a content change.
- **Design values live only in `tokens.css`.** No component contains a raw colour or a magic pixel value.

## Design notes

**The landing page is a door, not a room.** `/` is the wordmark, a discipline line, and the shortest list of ways in. It renders through `BaseLayout`'s `bare` variant, which drops the header and footer: the page *is* the navigation, so a nav bar above it would say everything twice. Every other page carries the full chrome, and the brand in that header comes back here. The introduction, `currently` and the project list live on `/about` and `/projects`, which already own that material.

**Lowercase by default.** Headings, nav, the name, and the `<title>` — down to shared-link previews. Capitals are kept for words that really are capitalised out in the world: repository names, products in a stack list, proper nouns inside prose.

**Light mode is paper, not screen.** An off-white beige (`--bg: #f2ece1`) under a warm near-black, with every neutral on the same warm hue so the page reads as one material rather than white with a tint on top. Contrast against `--bg`: text 13.8:1, muted 5.37:1, accent 5.93:1 — all above WCAG AA.

**One column width.** `--measure: 44rem`, used by the header, footer, index lists and prose alike, so every left edge on every page lines up. Two widths were tried first and abandoned: centring two different widths puts the header brand and the article title on different left edges, which is visible everywhere.

**Two text levels.** `--text` and `--text-muted`, nothing fainter. A third level was built and removed — at a contrast ratio that passes WCAG AA it sat within a hair of `--text-muted`, so it bought no visible hierarchy while inviting sub-AA text. Hierarchy comes from position, size and font family.

**Links are hairlines, not colours.** `border-bottom` in `--rule`, darkening to `--rule-strong` on hover. Nothing moves and nothing changes hue.

**Theme resolution** is CSS-first, so it is correct with JavaScript disabled:

1. `:root[data-theme='dark'|'light']` — an explicit choice, set by `ThemeInit` before first paint
2. `prefers-color-scheme` — the OS preference
3. light

The `:not([data-theme='light'])` guard on the media query is what lets an explicit light choice beat a dark OS. The toggle's icon *and* its accessible name are both rendered at build time, with CSS choosing between them — so they are correct on first paint and stay correct after toggling without any JavaScript involved.

**The case study's contents rail** is generated from the `headings` that `render()` returns, and is pure CSS: `position: sticky` in the right margin above 78rem, `display: none` below. No scroll-spy, because highlighting the current section is not worth a scroll listener.

**Fonts** (Inter, IBM Plex Mono) are downloaded at build time by Astro's Fonts API and served from this origin — no third-party request. Astro generates metric-matched fallbacks, so swapping in the real font causes no layout shift.

## Not built yet

Insertion points for each of these are documented in `.kiro/specs/personal-site-mvp/design.md` §9:

command palette · keyboard shortcuts · static search · random discovery · interactive trajectory simulation · maths typesetting · Open Graph images

## Deploying

The repo is `yuepeicheng/yuepeicheng.github.io`, so GitHub Pages serves it at the root of `https://yuepeicheng.github.io/` and no `base` is needed. Every push to `main` builds and deploys through `.github/workflows/deploy.yml` (Astro's official action). Pages source is set to "GitHub Actions" in the repo settings.

To move to a custom domain later:

- `astro.config.mjs` — change `site`, used for canonical URLs, Open Graph, and the sitemap
- `public/robots.txt` — change the `Sitemap:` host
- add `public/CNAME` containing the domain, and point DNS at GitHub Pages
