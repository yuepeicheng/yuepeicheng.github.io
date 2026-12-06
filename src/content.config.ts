import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Projects.
 *
 * Adding a project is one Markdown file in `src/content/projects/` and nothing
 * else: the index, the routes and the sitemap all read from here. Files prefixed
 * with `_` are ignored, which is how
 * `_template.md` can be committed without appearing on the site.
 */
const projects = defineCollection({
  loader: glob({
    base: './src/content/projects',
    pattern: ['**/*.md', '!**/_*.md'],
  }),
  schema: z.object({
    title: z.string(),
    /** Short domain summary shown next to the title, e.g. "physics + software". */
    tagline: z.string(),
    /** Used as the page meta description; keep it a sentence, not keywords. */
    description: z.string(),
    /** A string, so "2025–2026" never forces a schema migration. */
    year: z.string(),
    /**
     * Optional, and omitted from the meta line when absent. There is no default:
     * every project is "active" until it isn't, so the label only earns its place
     * when it says something a reader can't assume — that work has stopped, or
     * finished.
     */
    status: z.enum(['active', 'complete', 'paused']).optional(),
    /** Pins the project to the top of `/projects`, ahead of newer work. */
    featured: z.boolean().default(false),
    /** Tie-break within a year. Higher sorts first. */
    order: z.number().default(0),
    stack: z.array(z.string()).default([]),
    /**
     * An array rather than named `repo`/`demo` fields, so adding a paper or a
     * video link later needs no schema change.
     */
    links: z
      .array(
        z.object({
          label: z.string(),
          href: z.url(),
        })
      )
      .default([]),
    /** Surfaced on the page and used as `lastmod` in the sitemap. */
    updated: z.coerce.date().optional(),
    /** Visible in `dev`, excluded from production builds. */
    draft: z.boolean().default(false),
  }),
});

/**
 * Art.
 *
 * One Markdown file per drawing in `src/content/art/`, with the image file next
 * to it. The body is optional: anything written there appears under the
 * drawing on its own page. `_`-prefixed files are ignored, as with projects.
 */
const art = defineCollection({
  loader: glob({
    base: './src/content/art',
    pattern: ['**/*.md', '!**/_*.md'],
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Path relative to the Markdown file, e.g. `./night-walk.png`. */
      image: image(),
      /** Describes the drawing for screen readers. Required: art without alt text is invisible to some visitors. */
      alt: z.string(),
      date: z.coerce.date(),
      /**
       * Position on the wall: 1, 2, 3… Pieces fill left, right, left, right,
       * so 1 is top left and 2 top right. Pieces without one go after, newest
       * first.
       */
      order: z.number().int().positive().optional(),
      /** e.g. "procreate", "pencil", "gouache". Optional. */
      medium: z.string().optional(),
      /**
       * Optional animated version, e.g. `./mushroom.avif`, next to the Markdown
       * file. Plays on the wall in place of `image`, which stays required: it's
       * what reduced-motion visitors and older browsers see. Served as-is,
       * because Astro's image pipeline would flatten it to one frame.
       */
      motion: z
        .string()
        .regex(/^\.\/[\w.-]+\.avif$/, 'motion must be a ./file.avif next to the Markdown file')
        .optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects, art };
