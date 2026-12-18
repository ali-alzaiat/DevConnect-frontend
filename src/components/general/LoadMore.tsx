import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

type LoadMoreProps = {
  /** Items on screen */
  shown: number;
  /** Total matches, when the API counted them */
  total?: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  /** What the list holds, e.g. "articles" */
  noun: string;
};

/**
 * Footer of a cursor-paginated list: how much is showing and a button that
 * appends the next page. Renders nothing once everything fits on screen.
 */
const LoadMore = ({
  shown,
  total,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  noun
}: LoadMoreProps) => {
  if (!hasNextPage && (total === undefined || total <= shown)) return null;
  return (
    <div className="mt-8 flex flex-col items-center gap-3 border-t pt-6">
      {total !== undefined && (
        <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
          Showing {shown} of {total} {noun}
        </p>
      )}
      {hasNextPage && (
        <Button variant="outline" onClick={onLoadMore} disabled={isFetchingNextPage}>
          {isFetchingNextPage ? (
            <>
              <Spinner /> Loading
            </>
          ) : (
            `Load more ${noun}`
          )}
        </Button>
      )}
    </div>
  );
};

export default LoadMore;
