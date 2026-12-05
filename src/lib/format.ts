/**
 * Date formatting.
 *
 * Dates from frontmatter are parsed as UTC midnight, so formatting them in the
 * build machine's local timezone can shift them a day. `timeZone: 'UTC'` keeps
 * the rendered date equal to the authored date everywhere.
 */

const formatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** e.g. "4 March 2026" — for reading. */
export function formatDate(date: Date): string {
  return formatter.format(date);
}

/** e.g. "2026-03-04" — for `datetime` attributes and sitemap `lastmod`. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
