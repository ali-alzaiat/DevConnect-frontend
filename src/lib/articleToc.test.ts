import { describe, expect, it } from 'vitest';
import { buildToc, slugifyHeading, uniqueHeadingIds } from './articleToc';

describe('slugifyHeading', () => {
  it('lowercases, drops punctuation and joins words with dashes', () => {
    expect(slugifyHeading('Set up Prisma!')).toBe('set-up-prisma');
    expect(slugifyHeading('  What’s `useEffect` for?  ')).toBe('whats-useeffect-for');
  });

  it('keeps non-Latin letters and strips accents', () => {
    expect(slugifyHeading('Café crème')).toBe('cafe-creme');
    expect(slugifyHeading('مقدمة')).toBe('مقدمة');
  });

  it('falls back when nothing is left', () => {
    expect(slugifyHeading('!!!')).toBe('section');
  });
});

describe('uniqueHeadingIds', () => {
  it('numbers repeated headings', () => {
    expect(uniqueHeadingIds(['Setup', 'Usage', 'Setup', 'Setup'])).toEqual([
      'setup',
      'usage',
      'setup-1',
      'setup-2'
    ]);
  });
});

describe('buildToc', () => {
  it('makes depth relative to the outermost heading', () => {
    expect(
      buildToc([
        { level: 2, text: 'Intro' },
        { level: 3, text: 'Why' },
        { level: 2, text: 'Next steps' }
      ])
    ).toEqual([
      { id: 'intro', text: 'Intro', depth: 1 },
      { id: 'why', text: 'Why', depth: 2 },
      { id: 'next-steps', text: 'Next steps', depth: 1 }
    ]);
  });

  it('returns nothing for an article without headings', () => {
    expect(buildToc([])).toEqual([]);
  });
});
