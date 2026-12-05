// @ts-check
import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig, fontProviders } from 'astro/config';

// Used for canonical URLs, Open Graph tags and sitemap.xml.
// TODO(peicheng): when a custom domain is set up, change this, update
// public/robots.txt, and add public/CNAME.
const SITE = 'https://yuepeicheng.github.io';

/**
 * Sätteri hast plugin: Markdown links to other sites open in a new tab. Same
 * rule as `linkAttrs` in src/lib/site.ts.
 */
const externalLinks = {
  name: 'external-links',
  element: {
    filter: ['a'],
    /** @param {any} node @param {any} ctx */
    visit(node, ctx) {
      const href = String(node.properties?.href ?? '');
      if (!/^https?:\/\//i.test(href)) return;
      ctx.setProperty(node, 'target', '_blank');
      ctx.setProperty(node, 'rel', 'noopener noreferrer');
    },
  },
};

export default defineConfig({
  site: SITE,

  // Fonts are downloaded at build time and served from our own origin.
  // Astro generates metric-matched fallbacks automatically, so swapping in the
  // real font causes no layout shift.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-sans',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-mono',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
    },
  ],

  markdown: {
    processor: satteri({ hastPlugins: [externalLinks] }),
    // Dual themes emit --shiki-light / --shiki-dark custom properties; the
    // switch lives in global.css so it follows our own theme attribute rather
    // than only prefers-color-scheme. Vitesse is muted enough not to fight the
    // monochrome palette.
    shikiConfig: {
      themes: { light: 'vitesse-light', dark: 'vitesse-dark' },
      wrap: false,
    },
  },
});
