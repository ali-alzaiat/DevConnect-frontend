/**
 * Mirrors the backend's reading of GitHub addresses, so the form can tell
 * people right away when what they pasted isn't a repository.
 */
const GITHUB_REPO_INPUT =
  /^(?:(?:https?:\/\/)?(?:www\.)?github\.com\/)?([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100}?)(?:\.git)?(?:[/?#].*)?$/i;

/**
 * Turns what people paste ("owner/repo", "github.com/owner/repo", a clone URL
 * ending in .git, or a link to a file inside the repo) into
 * https://github.com/owner/repo. Returns null when it isn't a GitHub repo.
 */
export const toCanonicalGithubRepoUrl = (input: string): string | null => {
  const match = GITHUB_REPO_INPUT.exec(input.trim());
  if (!match) return null;
  const [, owner, repo] = match;
  if (repo === '.' || repo === '..') return null;
  return `https://github.com/${owner}/${repo}`;
};

/** "https://github.com/nestjs/nest" -> "nestjs/nest" */
export const githubRepoName = (repoUrl: string): string =>
  repoUrl.replace(/^https?:\/\/(www\.)?github\.com\//i, '');

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

/** 1234 -> "1.2K", like GitHub shows star counts */
export const formatCount = (value: number): string => compact.format(value);
