import type { TocEntry } from '@/components/articles/types';

/** An article needs a table of contents once it has this many headings. */
export const MIN_TOC_HEADINGS = 3;

/** Turns heading text into a URL fragment: "Set up Prisma!" becomes "set-up-prisma". */
export const slugifyHeading = (text: string): string =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^\p{Letter}\p{Number}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section';

/**
 * Gives each heading a unique id, in document order. Repeated titles get a
 * number, like GitHub does: "setup", "setup-1", "setup-2".
 */
export const uniqueHeadingIds = (texts: string[]): string[] => {
  const seen = new Map<string, number>();
  return texts.map((text) => {
    const base = slugifyHeading(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  });
};

/**
 * Builds the table of contents from heading levels and texts (h1 = 1).
 * Depth is relative, so an article that starts at h2 still has depth 1 entries.
 */
export const buildToc = (headings: { level: number; text: string }[]): TocEntry[] => {
  if (headings.length === 0) return [];
  const top = Math.min(...headings.map((h) => h.level));
  const ids = uniqueHeadingIds(headings.map((h) => h.text));
  return headings.map((h, index) => ({
    id: ids[index],
    text: h.text.trim(),
    depth: h.level - top + 1
  }));
};
