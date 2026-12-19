import { Skeleton } from '@/components/ui/skeleton';
import Page from './Page';
import type { PageSkeletonVariant } from './types';

const HeaderSkeleton = () => (
  <div className="flex flex-col gap-4 pb-8">
    <Skeleton className="h-4 w-28" />
    <Skeleton className="h-11 w-64 max-w-full sm:h-12" />
    <Skeleton className="h-5 w-96 max-w-full" />
  </div>
);

const GridBody = () => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: 6 }, (_, index) => (
      <div key={index} className="flex flex-col gap-3 rounded-xl border p-5">
        <div className="flex items-center gap-3">
          <Skeleton className="size-7 rounded-md" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-4/5" />
        <Skeleton className="mt-2 h-3 w-1/3" />
      </div>
    ))}
  </div>
);

const ReadingBody = () => (
  <div className="flex flex-col gap-3">
    {['w-full', 'w-11/12', 'w-full', 'w-4/5', 'w-full', 'w-2/3'].map((width, index) => (
      <Skeleton key={index} className={`h-4 ${width}`} />
    ))}
    <Skeleton className="mt-6 h-40 w-full rounded-xl" />
  </div>
);

const BoardBody = () => (
  <div className="grid gap-4 md:grid-cols-3">
    {[3, 2, 2].map((cards, column) => (
      <div key={column} className="flex flex-col gap-3 rounded-xl bg-muted/40 p-3">
        <Skeleton className="h-4 w-24" />
        {Array.from({ length: cards }, (_, index) => (
          <Skeleton key={index} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    ))}
  </div>
);

const bodies = { grid: GridBody, reading: ReadingBody, board: BoardBody };
const widths = { grid: 'default', reading: 'reading', board: 'full' } as const;

type PageSkeletonProps = {
  /** Match the page that is loading: lists, one long column, or a full-width board. */
  variant?: PageSkeletonVariant;
};

/**
 * Placeholder for the content area while a page's code or the signed-in user loads.
 * The sidebar and top bar stay in place around it.
 */
const PageSkeleton = ({ variant = 'grid' }: PageSkeletonProps) => {
  const Body = bodies[variant];

  return (
    <Page width={widths[variant]}>
      <div role="status" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading page</span>
        <HeaderSkeleton />
        <Body />
      </div>
    </Page>
  );
};

export default PageSkeleton;
