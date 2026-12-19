import { matchPublicPath, publicApiPath } from './publicPaths';

describe('matchPublicPath', () => {
  it.each([
    ['/articles/12', 'article', 12],
    ['/snippets/3/', 'snippet', 3],
    ['/projects/7', 'project', 7],
    ['/users/42', 'profile', 42]
  ])('matches %s', (path, kind, id) => {
    expect(matchPublicPath(path)).toMatchObject({ kind, id });
  });

  it('gives the canonical path without a trailing slash', () => {
    expect(matchPublicPath('/snippets/3/')?.path).toBe('/snippets/3');
  });

  it.each(['/articles', '/articles/abc', '/articles/0', '/articles/1/edit', '/chats/1', '/'])(
    'ignores %s',
    (path) => {
      expect(matchPublicPath(path)).toBeNull();
    }
  );
});

describe('publicApiPath', () => {
  it('maps a profile to the users endpoint', () => {
    expect(publicApiPath({ kind: 'profile', id: 4 })).toBe('/v1/public/users/4');
    expect(publicApiPath({ kind: 'article', id: 9 })).toBe('/v1/public/articles/9');
  });
});
