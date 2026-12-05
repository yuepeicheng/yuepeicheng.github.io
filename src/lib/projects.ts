import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/**
 * Drafts are visible while developing and absent from production builds, so
 * work in progress can be previewed without being published.
 */
const isVisible = ({ data }: Project) => (import.meta.env.PROD ? !data.draft : true);

/**
 * `getCollection()` returns entries in a non-deterministic, platform-dependent
 * order, so ordering has to be explicit. Featured first, then newest year, then
 * `order` descending, then title — a total order, so the build output is stable.
 *
 * `featured` used to promote a project to the homepage. The homepage is now a
 * landing page with no project list, so the flag pins the project to the top of
 * `/projects` instead: the same editorial intent, in the only place that still
 * lists projects.
 */
function byRecency(a: Project, b: Project): number {
  const featured = Number(b.data.featured) - Number(a.data.featured);
  if (featured !== 0) return featured;
  const year = b.data.year.localeCompare(a.data.year, 'en');
  if (year !== 0) return year;
  const order = b.data.order - a.data.order;
  if (order !== 0) return order;
  return a.data.title.localeCompare(b.data.title, 'en');
}

/** Every visible project: featured first, then newest. */
export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection('projects', isVisible);
  return projects.sort(byRecency);
}
