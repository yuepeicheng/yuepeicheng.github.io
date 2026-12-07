import { getCollection, type CollectionEntry } from 'astro:content';

export type Artwork = CollectionEntry<'art'>;

const isVisible = ({ data }: Artwork) => (import.meta.env.PROD ? !data.draft : true);

export async function getArt(): Promise<Artwork[]> {
  const art = await getCollection('art', isVisible);
  const rank = (piece: Artwork) => piece.data.order ?? Infinity;
  return art.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      b.data.date.getTime() - a.data.date.getTime() ||
      a.data.title.localeCompare(b.data.title, 'en'),
  );
}

export function artTransitionName(id: string): string {
  return `art-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}

const motionFiles = import.meta.glob<string>('../content/art/*.avif', {
  query: '?url',
  import: 'default',
  eager: true,
});

export function artMotion(piece: Artwork): string | null {
  const { motion } = piece.data;
  if (!motion) return null;
  const url = motionFiles[`../content/art/${motion.slice(2)}`];
  if (!url) throw new Error(`art/${piece.id}: motion file ${motion} not found in src/content/art/`);
  return url;
}

function hash(value: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function artHang(id: string): { tilt: number; tape: number } {
  const h = hash(id);
  const sign = h & 1 ? 1 : -1;
  const tilt = sign * (0.8 + ((h >>> 1) % 15) / 10);
  const tape = ((h >>> 5) % 9) - 4 - tilt * 0.5;
  return { tilt: Math.round(tilt * 10) / 10, tape: Math.round(tape * 10) / 10 };
}
