/** Most tags one snippet can carry (the backend keeps the first 10) */
export const MAX_TAGS = 10;
/** Most tags one article can carry; the backend refuses more */
export const MAX_ARTICLE_TAGS = 4;
const MAX_TAG_LENGTH = 32;

/**
 * Turns a tag as typed into its stored name, the same way the backend does:
 * no leading "#", lower case, spaces become dashes.
 */
export function normalizeTag(name: string): string {
  return name.trim().replace(/^#+/, '').toLowerCase().replace(/\s+/g, '-').slice(0, MAX_TAG_LENGTH);
}

/** Splits a comma-separated tag field into normalized, unique tags, at most `max` */
export function parseTagInput(input: string, max: number = MAX_TAGS): string[] {
  const tags = new Set<string>();
  for (const part of input.split(',')) {
    const tag = normalizeTag(part);
    if (tag) tags.add(tag);
  }
  return [...tags].slice(0, max);
}

/** The tag page address */
export const tagPath = (name: string) => `/tags/${encodeURIComponent(normalizeTag(name))}`;
