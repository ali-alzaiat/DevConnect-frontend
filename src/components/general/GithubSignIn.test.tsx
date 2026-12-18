import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import GithubSignIn from './GithubSignIn';

const getAuthProviders = vi.fn();

vi.mock('@/api/generated/auth/auth', () => ({
  useGetAuthProviders: (...args: unknown[]) => getAuthProviders(...args)
}));

describe('GithubSignIn', () => {
  beforeEach(() => {
    getAuthProviders.mockReset();
  });

  it('links to the backend GitHub route with the page to open next', () => {
    getAuthProviders.mockReturnValue({ data: { github: true } });
    render(<GithubSignIn next="/projects" />);

    const link = screen.getByRole('link', { name: /continue with github/i });
    expect(link.getAttribute('href')).toMatch(/\/v1\/auth\/github\?next=%2Fprojects$/);
  });

  it('is hidden when the server has no GitHub app set up', () => {
    getAuthProviders.mockReturnValue({ data: { github: false } });
    const { container } = render(<GithubSignIn />);

    expect(container.innerHTML).toBe('');
  });

  it('is hidden while the providers load', () => {
    getAuthProviders.mockReturnValue({ data: undefined });
    const { container } = render(<GithubSignIn />);

    expect(container.innerHTML).toBe('');
  });
});
