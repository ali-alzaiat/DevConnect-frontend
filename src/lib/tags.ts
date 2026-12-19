/** Most tags one article or snippet can carry (the backend keeps the first 10) */
export const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 32;

/**
 * Turns a tag as typed into its stored name, the same way the backend does:
 * no leading "#", lower case, spaces become dashes.
 */
export function normalizeTag(name: string): string {
  return name.trim().replace(/^#+/, '').toLowerCase().replace(/\s+/g, '-').slice(0, MAX_TAG_LENGTH);
}

/** Splits a comma-separated tag field into normalized, unique tags */
export function parseTagInput(input: string): string[] {
  const tags = new Set<string>();
  for (const part of input.split(',')) {
    const tag = normalizeTag(part);
    if (tag) tags.add(tag);
  }
  return [...tags].slice(0, MAX_TAGS);
}

/** The tag page address */
export const tagPath = (name: string) => `/tags/${encodeURIComponent(normalizeTag(name))}`;
