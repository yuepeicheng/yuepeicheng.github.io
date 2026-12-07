export const site = {
  name: 'peicheng yue',
  brand: 'peicheng yue.',
  description:
    'peicheng yue — computer science, machine learning, and mathematical modelling. selected projects and writing about the work.',
  email: 'yuepeicheng2008@gmail.com',
  lang: 'en',
} as const;

export interface NavItem {
  label: string;
  href: string;
}

export const nav: readonly NavItem[] = [
  { label: 'about', href: '/about/' },
  { label: 'experience', href: '/experience/' },
  { label: 'projects', href: '/projects/' },
] as const;

export const profiles: readonly NavItem[] = [
  { label: 'github', href: 'https://github.com/yuepeicheng' },
  { label: 'linkedin', href: 'https://www.linkedin.com/in/peichengyue/' },
  { label: 'instagram', href: 'https://www.instagram.com/pcy.0707/' },
  { label: 'email', href: `mailto:${site.email}` },
] as const;

export function isCurrent(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname.startsWith(href);
}

export function linkAttrs(href: string): { target?: '_blank'; rel?: string } {
  return /^https?:\/\//i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
}
