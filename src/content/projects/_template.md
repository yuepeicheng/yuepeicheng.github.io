---
# Starting point for a new project page.
#
# The leading underscore keeps this file out of the collection (see the glob
# pattern in src/content.config.ts), so it can live in the repo without
# appearing on the site. Copy it, drop the underscore, and the project shows up
# on /projects and in the sitemap. Nothing else needs editing.
#
# House style is lowercase, here as everywhere else. The exception is a word that
# is genuinely capitalised out in the world: a repository name, a product in the
# stack list, a proper noun inside prose.

title: project title
tagline: two or three words # e.g. "math modelling + fullstack"
description: One sentence. Used as the page's meta description, so write it for a human.
year: '2026' # a string, so "2025–2026" also works
# status: complete       # optional: active | complete | paused. Omit it unless the
#                        # label tells a reader something they can't assume.
featured: false # true pins it to the top of /projects
order: 0 # tie-break within a year; higher sorts first
stack: []
links: [] # [{ label: 'repository', href: 'https://…' }] — shown beside the title
# demo: ./my-project.mp4 # video or image next to this file; an empty box shows until it's set
# updated: 2026-01-01   # optional; shown on the page and used as sitemap lastmod
draft: true # visible in `astro dev`, excluded from the production build
---

An opening paragraph, before the first heading, that says what this is and why it
is interesting. It stands in for an abstract.

## overview

## motivation

## problem

## approach

## implementation

## challenges

## results

## lessons learned
