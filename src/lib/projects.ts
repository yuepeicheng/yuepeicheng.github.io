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

const mediaFiles = import.meta.glob<string>(
  '../content/projects/*.{mp4,webm,png,jpg,jpeg,gif,avif,vtt}',
  // no-inline: small files (a .vtt especially) would otherwise become data: URIs,
  // which some browsers refuse as a <track> source.
  { query: '?url&no-inline', import: 'default', eager: true }
);

function mediaUrl(project: Project, file: string): string {
  const src = mediaFiles[`../content/projects/${file.slice(2)}`];
  if (!src) throw new Error(`projects/${project.id}: ${file} not found in src/content/projects/`);
  return src;
}

export interface ProjectDemo {
  src: string;
  video: boolean;
  captions?: string;
}

export function projectDemo(project: Project): ProjectDemo | null {
  const { demo, captions } = project.data;
  if (!demo) return null;
  return {
    src: mediaUrl(project, demo),
    video: /\.(mp4|webm)$/.test(demo),
    captions: captions ? mediaUrl(project, captions) : undefined,
  };
}
