import { getCollection, type CollectionEntry } from 'astro:content';

export type Artwork = CollectionEntry<'art'>;

const isVisible = ({ data }: Artwork) => (import.meta.env.PROD ? !data.draft : true);

/**
 * Every visible drawing in wall order: pieces with an `order` first, by that
 * number; then the rest newest first. The title is a stable final tie-break.
 */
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

/**
 * The view-transition-name shared by a drawing's thumbnail and its full view,
 * which is what lets the browser morph one into the other. Names must be valid
 * CSS identifiers, so anything else in the id is replaced.
 */
export function artTransitionName(id: string): string {
  return `art-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}

/**
 * Animated files in the art folder, as built URLs. Vite copies each one into
 * the output with a content hash, so it caches forever and still updates.
 */
const motionFiles = import.meta.glob<string>('../content/art/*.avif', {
  query: '?url',
  import: 'default',
  eager: true,
});

/** The URL of a drawing's animated version, or null if it has none. */
export function artMotion(piece: Artwork): string | null {
  const { motion } = piece.data;
  if (!motion) return null;
  const url = motionFiles[`../content/art/${motion.slice(2)}`];
  if (!url) throw new Error(`art/${piece.id}: motion file ${motion} not found in src/content/art/`);
  return url;
}

/** FNV-1a: a small, stable string hash. Same id, same number, every build. */
function hash(value: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * How a drawing hangs on the wall: the paper's tilt and the tape's, in degrees.
 * Derived from the id rather than random, so a piece keeps its angle across
 * builds and adding a new drawing never reshuffles the others. The paper never
 * sits dead straight (that reads as a layout bug), and leans either way.
 */
export function artHang(id: string): { tilt: number; tape: number } {
  const h = hash(id);
  const sign = h & 1 ? 1 : -1;
  const tilt = sign * (0.8 + ((h >>> 1) % 15) / 10); // ±0.8° … ±2.2°
  const tape = ((h >>> 5) % 9) - 4 - tilt * 0.5; // a few degrees off the paper
  return { tilt: Math.round(tilt * 10) / 10, tape: Math.round(tape * 10) / 10 };
}
