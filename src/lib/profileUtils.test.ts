import { describe, expect, it } from 'vitest';
import {
  buildHeatmap,
  describeDay,
  displayUrl,
  heatLevel,
  mergeSkills,
  pinHref,
  resolveAvatarUrl
} from './profileUtils';

describe('heatLevel', () => {
  it('is 0 for no activity and at least 1 for any', () => {
    expect(heatLevel(0, 10)).toBe(0);
    expect(heatLevel(1, 100)).toBe(1);
  });
  it('splits into quarters of the busiest day', () => {
    expect(heatLevel(5, 10)).toBe(2);
    expect(heatLevel(8, 10)).toBe(4);
    expect(heatLevel(10, 10)).toBe(4);
  });
});

describe('buildHeatmap', () => {
  // 2026-12-06 is a Sunday, 2026-12-18 a Friday
  const activity = {
    from: '2026-12-08',
    to: '2026-12-18',
    total: 5,
    days: [
      { date: '2026-12-08', articles: 1, snippets: 0, tasks: 0 },
      { date: '2026-12-18', articles: 1, snippets: 2, tasks: 1 }
    ]
  };

  it('makes Sunday-first weeks and skips days before the range', () => {
    const weeks = buildHeatmap(activity);
    expect(weeks).toHaveLength(2);
    expect(weeks[0][0].date).toBe('2026-12-08'); // Tuesday; Sun and Mon left out
    expect(weeks[0]).toHaveLength(5);
    expect(weeks[1][0].date).toBe('2026-12-13');
  });

  it('marks days after the end as future and shades by count', () => {
    const last = buildHeatmap(activity)[1];
    expect(last).toHaveLength(7);
    const friday = last.find((c) => c.date === '2026-12-18')!;
    expect(friday).toMatchObject({ count: 4, level: 4, future: false });
    expect(last.find((c) => c.date === '2026-12-19')!.future).toBe(true);
    expect(buildHeatmap(activity)[0][0].level).toBe(1);
  });
});

describe('describeDay', () => {
  it('lists what happened', () => {
    expect(describeDay({ articles: 1, snippets: 2, tasks: 1 })).toBe(
      '1 article, 2 snippets, 1 task finished'
    );
    expect(describeDay({ articles: 0, snippets: 0, tasks: 3 })).toBe('3 tasks finished');
    expect(describeDay({ articles: 0, snippets: 0, tasks: 0 })).toBe('No activity');
  });
});

describe('resolveAvatarUrl', () => {
  it('prefixes API paths and keeps full addresses', () => {
    expect(resolveAvatarUrl('/v1/user/7/avatar?v=1', 'http://api.test/')).toBe(
      'http://api.test/v1/user/7/avatar?v=1'
    );
    expect(resolveAvatarUrl('https://avatars.githubusercontent.com/u/1', 'http://api.test')).toBe(
      'https://avatars.githubusercontent.com/u/1'
    );
    expect(resolveAvatarUrl(null)).toBeUndefined();
  });
});

describe('small helpers', () => {
  it('links pins to their pages', () => {
    expect(pinHref('SNIPPET', 4)).toBe('/snippets/4');
  });
  it('shortens links for display', () => {
    expect(displayUrl('https://www.github.com/ada/')).toBe('github.com/ada');
  });
  it('merges typed skills without repeats', () => {
    expect(mergeSkills(['Go'], ' rust, go ,  Node   JS,')).toEqual(['Go', 'rust', 'Node JS']);
    expect(mergeSkills(['a', 'b'], 'c, d', 3)).toEqual(['a', 'b', 'c']);
  });
});
