/**
 * Site-wide metadata and the canonical route table.
 *
 * Everything that appears in more than one place lives here, so there is
 * exactly one thing to edit. The `nav` array is also the seam for a future
 * command palette or keyboard shortcuts: those features need a list of routes,
 * and this is already it.
 */

/*
  The site is set lowercase, name included — including in <title> and Open Graph,
  so a shared link reads in the same voice as the page. Capitals are reserved for
  words that are genuinely capitalised out in the world: repository names,
  product names in a stack list, proper nouns inside prose.
*/
export const site = {
  name: 'peicheng yue',
  /** With the full stop: the wordmark, used for the header brand and the landing. */
  brand: 'peicheng yue.',
  /** Default meta description, overridden per page. */
  description:
    'peicheng yue — computer science, machine learning, and mathematical modelling. selected projects and writing about the work.',
  /** Public contact address, used for mailto: links. */
  email: 'yuepeicheng2008@gmail.com',
  locale: 'en',
  lang: 'en',
} as const;

export interface NavItem {
  label: string;
  href: string;
}

export const nav: readonly NavItem[] = [
  { label: 'about', href: '/about' },
  { label: 'experience', href: '/experience' },
  { label: 'projects', href: '/projects' },
] as const;

/**
 * External profiles.
 *
 * TODO(peicheng): add the email address. Any entry left as an empty string is
 * skipped at render time rather than shipped as a dead link.
 */
export const profiles: readonly NavItem[] = [
  { label: 'github', href: 'https://github.com/yuepeicheng' },
  { label: 'linkedin', href: 'https://www.linkedin.com/in/peichengyue/' },
  { label: 'instagram', href: 'https://www.instagram.com/pcy.0707/' },
  { label: 'email', href: '' }, // TODO: mailto:<address>
] as const;

/** Only the profiles that have actually been filled in. */
export const activeProfiles = profiles.filter((p) => p.href.length > 0);

/**
 * True when `pathname` is the given route or a descendant of it.
 * Used for `aria-current`, so `/projects/foo` still marks `projects` as current.
 */
export function isCurrent(pathname: string, href: string): boolean {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (href === '/') return path === '/';
  return path === href || path.startsWith(`${href}/`);
}

/**
 * Attributes for a link: off-site http(s) URLs open in a new tab, everything
 * else (internal routes, anchors, mailto:) is left alone. Spread onto an <a>.
 * Markdown links get the same treatment from the rehype plugin in
 * astro.config.mjs.
 */
export function linkAttrs(href: string): { target?: '_blank'; rel?: string } {
  return /^https?:\/\//i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
}
