import type { APIRoute } from 'astro';
import { isoDate } from '../lib/format';
import { getProjects } from '../lib/projects';
import { nav } from '../lib/site';

interface SitemapEntry {
  path: string;
  lastmod?: string;
}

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

  // Projects live on /projects itself (old /projects/<id>/ URLs only redirect),
  // so the index's lastmod is the most recent `updated` across them.
  const projects = await getProjects();
  const updated = projects
    .map((project) => project.data.updated)
    .filter((date): date is Date => date instanceof Date)
    .sort((a, b) => b.getTime() - a.getTime())[0];

  const entries: SitemapEntry[] = [
    { path: '/' },
    ...nav.map((item) => ({
      path: item.href,
      lastmod: item.href === '/projects/' && updated ? isoDate(updated) : undefined,
    })),
    { path: '/quotes/' },
    { path: '/art/' },
    { path: '/bucket-list/' },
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
