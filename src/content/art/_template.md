---
# Starting point for a new drawing.
#
# Put the image file in this folder (src/content/art/), copy this file next to
# it, drop the leading underscore, and point `image` at the file. The drawing
# appears on /art, newest first, with its own page. Astro resizes and converts
# the image at build time, so export at full resolution.
#
# The underscore keeps this template out of the collection.

title: untitled
image: ./your-drawing.png
alt: Describe what's in the drawing, for people who can't see it.
date: 2026-01-01
# medium: procreate   # optional
draft: true # visible in `astro dev`, excluded from the production build
---

Optional. A line or two about the drawing, shown under it on its own page.
