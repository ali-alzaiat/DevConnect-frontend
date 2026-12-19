import { describe, expect, it } from 'vitest';
import { normalizeTag, parseTagInput, tagPath } from './tags';

describe('tags', () => {
  it('normalizes a typed tag like the backend', () => {
    expect(normalizeTag('  #React Native ')).toBe('react-native');
  });

  it('parses a comma-separated field into unique tags', () => {
    expect(parseTagInput('Go, #go, , rust')).toEqual(['go', 'rust']);
  });

  it('keeps at most ten tags', () => {
    const input = Array.from({ length: 12 }, (_, i) => `t${i}`).join(',');
    expect(parseTagInput(input)).toHaveLength(10);
  });

  it('builds an encoded tag path', () => {
    expect(tagPath('C#')).toBe('/tags/c%23');
  });
});
