import { describe, expect, it } from 'vitest';
import { githubProfileUrl, githubSignInErrorMessage, githubSignInUrl } from './githubSignIn';

describe('githubSignInUrl', () => {
  it('points at the backend start route', () => {
    expect(githubSignInUrl()).toMatch(/\/v1\/auth\/github$/);
  });

  it('passes the page to open after signing in', () => {
    expect(githubSignInUrl('/projects/4')).toMatch(/\/v1\/auth\/github\?next=%2Fprojects%2F4$/);
  });
});

describe('githubSignInErrorMessage', () => {
  it('ignores missing and unrelated errors', () => {
    expect(githubSignInErrorMessage(null)).toBeNull();
    expect(githubSignInErrorMessage('something_else')).toBeNull();
  });

  it('explains known GitHub errors', () => {
    expect(githubSignInErrorMessage('github_no_verified_email')).toMatch(/verified email/);
    expect(githubSignInErrorMessage('github_denied')).toMatch(/cancelled/);
  });

  it('falls back to a generic message for unknown GitHub errors', () => {
    expect(githubSignInErrorMessage('github_new_reason')).toMatch(/couldn't reach GitHub/);
  });
});

describe('githubProfileUrl', () => {
  it('builds the profile link', () => {
    expect(githubProfileUrl('octo-cat')).toBe('https://github.com/octo-cat');
  });
});
