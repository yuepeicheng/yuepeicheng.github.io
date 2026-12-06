import type { APIRoute } from 'astro';
import { isoDate } from '../lib/format';
import { getProjects } from '../lib/projects';
import { nav } from '../lib/site';

/**
 * sitemap.xml, generated from the route table and the projects collection.
 *
 * Deliberately hand-rolled rather than using @astrojs/sitemap: the integration
 * pulls in two dependencies to emit a handful of URLs, and it can't source
 * `lastmod` from content. This stays at zero dependencies and uses each
 * project's `updated` date where one exists.
 *
 * This is also the pattern to copy for any future endpoint that iterates
 * collections — a search index, for instance.
 */

interface SitemapEntry {
  path: string;
  lastmod?: string;
}

/** XML requires these five to be escaped in text content and attributes. */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  if (!site) {
    throw new Error('`site` must be set in astro.config.mjs to generate a sitemap.');
  }

  const projects = await getProjects();

  const entries: SitemapEntry[] = [
    { path: '/' },
    // The nav table is already the list of top-level routes; reusing it means a
    // new section can never be forgotten here.
    ...nav.map((item) => ({ path: item.href })),
    // Linked from /about but deliberately left out of the nav.
    { path: '/quotes/' },
    { path: '/art/' },
    ...projects.map((project) => ({
      path: `/projects/${project.id}/`,
      lastmod: project.data.updated ? isoDate(project.data.updated) : undefined,
    })),
    // Per-drawing pages are parked (src/pages/art/_[...id].astro). When they
    // come back, add `getArt()` here and map each piece to `/art/${piece.id}/`.
  ];

  const urls = entries
    .map(({ path, lastmod }) => {
      const loc = escapeXml(new URL(path, site).href);
      const modified = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : '';
      return `  <url>\n    <loc>${loc}</loc>${modified}\n  </url>`;
    })
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
