import { describe, expect, it } from 'vitest';
import { formatCount, githubRepoName, toCanonicalGithubRepoUrl } from './githubRepo';

describe('toCanonicalGithubRepoUrl', () => {
  it.each([
    ['https://github.com/nestjs/nest', 'https://github.com/nestjs/nest'],
    ['github.com/nestjs/nest.git', 'https://github.com/nestjs/nest'],
    ['https://www.github.com/nestjs/nest/tree/master/src', 'https://github.com/nestjs/nest'],
    [' vercel/next.js ', 'https://github.com/vercel/next.js']
  ])('reads %s', (input, expected) => {
    expect(toCanonicalGithubRepoUrl(input)).toBe(expected);
  });

  it.each(['https://gitlab.com/a/b', 'https://github.com/nestjs', 'hello', ''])(
    'rejects %s',
    (input) => {
      expect(toCanonicalGithubRepoUrl(input)).toBeNull();
    }
  );
});

describe('githubRepoName', () => {
  it('drops the GitHub address', () => {
    expect(githubRepoName('https://github.com/nestjs/nest')).toBe('nestjs/nest');
  });
});

describe('formatCount', () => {
  it('shortens large numbers', () => {
    expect(formatCount(950)).toBe('950');
    expect(formatCount(1234)).toBe('1.2K');
    expect(formatCount(70500)).toBe('70.5K');
  });
});
