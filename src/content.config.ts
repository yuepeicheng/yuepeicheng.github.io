import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({
    base: './src/content/projects',
    pattern: ['**/*.md', '!**/_*.md'],
  }),
  schema: ({ image }) => z.object({
    title: z.string(),
    tagline: z.string(),
    description: z.string(),
    year: z.string(),
    status: z.enum(['active', 'complete', 'paused']).optional(),
    featured: z.boolean().default(false),
    order: z.number().default(0),
    stack: z.array(z.string()).default([]),
    url: z.url().optional(),
    links: z
      .array(
        z.object({
          label: z.string(),
          href: z.url(),
        })
      )
      .default([]),
    demo: z
      .string()
      .regex(
        /^\.\/[\w.-]+\.(mp4|webm|png|jpe?g|gif|avif)$/,
        'demo must be a ./file (mp4, webm, png, jpg, gif, avif) next to the Markdown file'
      )
      .optional(),
    poster: image().optional(),
    captions: z
      .string()
      .regex(/^\.\/[\w.-]+\.vtt$/, 'captions must be a ./file.vtt next to the Markdown file')
      .optional(),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

const art = defineCollection({
  loader: glob({
    base: './src/content/art',
    pattern: ['**/*.md', '!**/_*.md'],
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      image: image(),
      alt: z.string(),
      date: z.coerce.date(),
      order: z.number().int().positive().optional(),
      medium: z.string().optional(),
      motion: z
        .string()
        .regex(/^\.\/[\w.-]+\.avif$/, 'motion must be a ./file.avif next to the Markdown file')
        .optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects, art };
