---
# Starting point for a new project.
#
# The leading underscore keeps this file out of the collection (see the glob
# pattern in src/content.config.ts), so it can live in the repo without
# appearing on the site. Copy it, drop the underscore, and the project shows up
# as a block on /projects. Nothing else needs editing.
#
# House style is lowercase, here as everywhere else. The exception is a word that
# is genuinely capitalised out in the world: a repository name, a product in the
# stack list, a proper noun inside prose.
#
# Only the frontmatter is shown. Anything written below the closing --- is not
# rendered: there are no per-project pages, so the demo does the explaining.

title: project title
tagline: two or three words # e.g. "math modelling + fullstack"
description: One sentence, shown under the title. A result number here does more than anything else.
year: '2026' # a string, so "2025–2026" also works
# status: complete       # optional: active | complete | paused. Omit it unless the
#                        # label tells a reader something they can't assume.
featured: false # true pins it to the top of /projects
order: 0 # tie-break within a year; higher sorts first
stack: []
# url: https://…        # the live project; makes the title a link (with ↗)
links: [] # [{ label: 'paper', href: 'https://…' }] — shown beside the title.
#          # label 'github' renders as the GitHub logo; keep other labels to one word.
# demo: ./my-project.mp4        # video or image next to this file; omit it and the block is text only
# poster: ./my-project-poster.jpg # still shown before the video loads; also sets the box's aspect ratio
# captions: ./my-project.vtt    # WebVTT track, on by default, that labels what the video is showing
# updated: 2026-01-01   # optional; used as the sitemap lastmod for /projects
draft: true # visible in `astro dev`, excluded from the production build
---
