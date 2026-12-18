/** Where "Continue with GitHub" starts: a full-page visit to the backend. */
export const githubSignInUrl = (next?: string | null) => {
  const base = `${import.meta.env.VITE_BACKEND_URL ?? ''}/v1/auth/github`;
  return next ? `${base}?${new URLSearchParams({ next }).toString()}` : base;
};

const GITHUB_ERROR_MESSAGES: Record<string, string> = {
  github_denied: 'GitHub sign-in was cancelled.',
  github_unavailable: "GitHub sign-in isn't set up on this server yet.",
  github_state: 'That GitHub sign-in link expired. Please try again.',
  github_no_verified_email:
    'Your GitHub account has no verified email address. Verify one on GitHub, then try again.',
  github_linked_elsewhere:
    'The DevConnect account with this email is already linked to a different GitHub account.',
  github_failed: "We couldn't reach GitHub. Please try again."
};

/**
 * The message for the `?error=` the backend adds when it sends the browser
 * back to the login page, or `null` when it isn't a GitHub sign-in error.
 */
export const githubSignInErrorMessage = (code: string | null): string | null => {
  if (!code?.startsWith('github_')) return null;
  return GITHUB_ERROR_MESSAGES[code] ?? GITHUB_ERROR_MESSAGES.github_failed;
};

/** A GitHub profile link from a username. */
export const githubProfileUrl = (username: string) =>
  `https://github.com/${encodeURIComponent(username)}`;
