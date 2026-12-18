import { describe, expect, it } from 'vitest';
import type { SearchResponseDto } from '@/api/model';
import { SERVER_RESULT_PREFIX, commandMenuFilter, toCommandResultGroups } from './commandSearch';

const empty = { items: [], total: 0 };

const response: SearchResponseDto = {
  articles: {
    items: [{ id: 7, title: 'Caching with Redis', description: 'Notes', authorName: 'Ali' }],
    total: 9
  },
  snippets: {
    items: [
      { id: 3, name: 'redis client', description: null, tags: ['redis', 'node', 'ts', 'cache'] }
    ],
    total: 1
  },
  projects: empty,
  people: { items: [{ id: 2, name: 'Reda' }], total: 1 }
};

describe('toCommandResultGroups', () => {
  it('returns nothing before the first response', () => {
    expect(toCommandResultGroups(undefined, 'redis')).toEqual([]);
  });

  it('keeps the order articles, snippets, projects, people and drops empty kinds', () => {
    const groups = toCommandResultGroups(response, 'redis');
    expect(groups.map((g) => g.kind)).toEqual(['article', 'snippet', 'person']);
  });

  it('links each hit to its page and each kind to its Explore tab', () => {
    const [articles, snippets, people] = toCommandResultGroups(response, 'redis cache');
    expect(articles.items[0]).toMatchObject({
      label: 'Caching with Redis',
      detail: 'by Ali',
      path: '/articles/7'
    });
    expect(articles.total).toBe(9);
    expect(articles.seeAllPath).toBe('/explore?q=redis%20cache&tab=articles');
    expect(snippets.items[0].detail).toBe('redis · node · ts');
    expect(people.items[0].path).toBe('/users/2');
    expect(people.seeAllPath).toContain('tab=users');
  });

  it('shortens long descriptions', () => {
    const groups = toCommandResultGroups(
      {
        articles: empty,
        snippets: empty,
        people: empty,
        projects: { items: [{ id: 1, title: 'Big', description: 'word '.repeat(40) }], total: 1 }
      },
      'big'
    );
    const detail = groups[0].items[0].detail!;
    expect(detail.length).toBeLessThanOrEqual(80);
    expect(detail.endsWith('…')).toBe(true);
  });
});

describe('commandMenuFilter', () => {
  it('always keeps server results', () => {
    expect(commandMenuFilter(`${SERVER_RESULT_PREFIX}article:7`, 'zzz')).toBe(1);
  });

  it('fuzzy matches everything else', () => {
    expect(commandMenuFilter('Projects', 'proj')).toBeGreaterThan(0);
    expect(commandMenuFilter('Projects', 'zzz')).toBe(0);
  });
});
