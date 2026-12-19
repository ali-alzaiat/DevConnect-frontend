import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { TooltipProvider } from '@/components/ui/tooltip';
import type { ProfileResponseDto } from '@/api/model';
import ProfileView from './ProfileView';

const getProfile = vi.fn();
const getActivity = vi.fn();

vi.mock('@/api/generated/profiles/profiles', () => ({
  useGetProfile: (...args: unknown[]) => getProfile(...args),
  useGetProfileActivity: (...args: unknown[]) => getActivity(...args)
}));

const profile: ProfileResponseDto = {
  id: 3,
  name: 'Sara Khaled',
  avatarUrl: null,
  bio: 'Frontend engineer who likes design systems',
  location: 'Alexandria',
  websiteUrl: null,
  githubUrl: 'https://github.com/sara',
  linkedinUrl: null,
  skills: ['React', 'CSS'],
  createdAt: '2025-03-01T00:00:00Z',
  isMe: false,
  email: null,
  stats: { articles: 4, snippets: 2, projects: 1 },
  pins: [
    {
      kind: 'ARTICLE',
      id: 21,
      title: 'Theming with CSS variables',
      description: null,
      visibility: 'PUBLIC',
      updatedAt: '2026-12-01T00:00:00Z'
    }
  ]
};

const renderView = () =>
  render(
    <MemoryRouter>
      <TooltipProvider>
        <ProfileView userId={3} crumbs={() => [{ label: 'Person' }]} />
      </TooltipProvider>
    </MemoryRouter>
  );

describe('ProfileView', () => {
  beforeEach(() => {
    getActivity.mockReturnValue({
      data: {
        from: '2026-12-01',
        to: '2026-12-18',
        total: 3,
        days: [{ date: '2026-12-10', articles: 1, snippets: 1, tasks: 1 }]
      },
      isLoading: false
    });
  });

  it("shows someone else's bio, links, skills, public counts and pins, without edit buttons", () => {
    getProfile.mockReturnValue({ data: profile, isLoading: false, isError: false });
    renderView();

    expect(screen.getByText('Frontend engineer who likes design systems')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'GitHub: github.com/sara' }).getAttribute('rel')
    ).toContain('noopener');
    expect(screen.getByText('CSS')).toBeTruthy();
    expect(screen.getByText('Public articles')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /Theming with CSS variables/ }).getAttribute('href')
    ).toBe('/articles/21');
    expect(screen.queryByRole('button', { name: /Edit profile/ })).toBeNull();
    expect(screen.getByRole('img', { name: /3 items in the last year/ })).toBeTruthy();
  });

  it('offers edit, share and pinning on your own profile', () => {
    getProfile.mockReturnValue({
      data: { ...profile, isMe: true, email: 'sara@example.com', pins: [] },
      isLoading: false,
      isError: false
    });
    renderView();

    expect(screen.getByRole('button', { name: /Edit profile/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Share/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Pin items/ })).toBeTruthy();
    expect(screen.getByText('sara@example.com')).toBeTruthy();
  });

  it('says so when the profile does not load', () => {
    getProfile.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    renderView();
    expect(screen.getByText("This profile didn't load")).toBeTruthy();
  });
});
