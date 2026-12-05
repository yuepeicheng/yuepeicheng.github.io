import { getCollection, type CollectionEntry } from 'astro:content';

export type Artwork = CollectionEntry<'art'>;

const isVisible = ({ data }: Artwork) => (import.meta.env.PROD ? !data.draft : true);

/** Every visible drawing, newest first, with the title as a stable tie-break. */
export async function getArt(): Promise<Artwork[]> {
  const art = await getCollection('art', isVisible);
  return art.sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.data.title.localeCompare(b.data.title, 'en'),
  );
}

/**
 * The view-transition-name shared by a drawing's thumbnail and its full view,
 * which is what lets the browser morph one into the other. Names must be valid
 * CSS identifiers, so anything else in the id is replaced.
 */
export function artTransitionName(id: string): string {
  return `art-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}
