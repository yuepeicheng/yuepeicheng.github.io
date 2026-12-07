import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

const isVisible = ({ data }: Project) => (import.meta.env.PROD ? !data.draft : true);

function byRecency(a: Project, b: Project): number {
  const featured = Number(b.data.featured) - Number(a.data.featured);
  if (featured !== 0) return featured;
  const year = b.data.year.localeCompare(a.data.year, 'en');
  if (year !== 0) return year;
  const order = b.data.order - a.data.order;
  if (order !== 0) return order;
  return a.data.title.localeCompare(b.data.title, 'en');
}

export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection('projects', isVisible);
  return projects.sort(byRecency);
}
