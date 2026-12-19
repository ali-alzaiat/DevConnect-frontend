import { Archive, CircleAlert, Code2, GitCommitHorizontal, Star } from 'lucide-react';
import type { ProjectRepositoryDto } from '@/api/model';
import GithubMark from '@/components/general/GithubMark';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCount, githubRepoName } from '@/lib/githubRepo';
import { timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';

type ProjectRepoSummaryProps = {
  /** The linked address, shown even before GitHub answers. */
  repoUrl: string;
  summary?: ProjectRepositoryDto;
  isLoading?: boolean;
  className?: string;
};

const Item = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cn('flex min-w-0 items-center gap-1.5', className)}>{children}</span>
);

/**
 * One line about the project's GitHub repo: its name (a link), stars,
 * language and latest commit. Says so plainly when GitHub can't see the repo
 * or can't be reached, and keeps the link either way.
 */
const ProjectRepoSummary = ({
  repoUrl,
  summary,
  isLoading,
  className
}: ProjectRepoSummaryProps) => {
  const href = summary?.status === 'ok' ? summary.repoUrl : repoUrl;
  const name = summary?.status === 'ok' ? summary.fullName : githubRepoName(repoUrl);

  return (
    <span
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground',
        className
      )}
    >
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="flex min-w-0 items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline"
      >
        <GithubMark />
        <span className="truncate">{name}</span>
      </a>

      {isLoading && (
        <>
          <Skeleton className="h-4 w-14" aria-label="Loading GitHub details" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-48" />
        </>
      )}

      {summary?.status === 'ok' && (
        <>
          {summary.archived && (
            <Item>
              <Archive className="size-3.5" aria-hidden />
              Archived
            </Item>
          )}
          <Item>
            <Star className="size-3.5" aria-hidden />
            <span>
              <span className="font-medium text-foreground tabular-nums">
                {formatCount(summary.stars ?? 0)}
              </span>{' '}
              {summary.stars === 1 ? 'star' : 'stars'}
            </span>
          </Item>
          {summary.language && (
            <Item>
              <Code2 className="size-3.5" aria-hidden />
              {summary.language}
            </Item>
          )}
          <Item className="max-w-full">
            <GitCommitHorizontal className="size-3.5 shrink-0" aria-hidden />
            {summary.lastCommit ? (
              <a
                href={summary.lastCommit.url}
                target="_blank"
                rel="noreferrer"
                title={summary.lastCommit.message}
                className="flex min-w-0 items-center gap-1 underline-offset-4 hover:underline"
              >
                <span className="shrink-0">Last commit {timeAgo(summary.lastCommit.date)}:</span>
                <span className="truncate max-w-[32ch] text-foreground">
                  {summary.lastCommit.message}
                </span>
              </a>
            ) : (
              'No commits yet'
            )}
          </Item>
        </>
      )}

      {summary?.status === 'not_found' && (
        <Item>
          <CircleAlert className="size-3.5" aria-hidden />
          GitHub can't find this repository. It may be private, renamed or deleted.
        </Item>
      )}

      {summary?.status === 'unavailable' && (
        <Item>
          <CircleAlert className="size-3.5" aria-hidden />
          Couldn't reach GitHub just now, so stars and commits are hidden.
        </Item>
      )}
    </span>
  );
};

export default ProjectRepoSummary;
