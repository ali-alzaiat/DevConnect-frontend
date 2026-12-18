import { Braces, Plus } from 'lucide-react';
import PageHeader from '../general/PageHeader';
import Page from '../general/Page';
import { Button } from '../ui/button';
import { useGetAllSnippetsInfinite } from '@/api/generated/snippets/snippets';
import LoadMore from '@/components/general/LoadMore';
import { LIST_PAGE_SIZE, cursorPageOptions, flattenPages, totalFromPages } from '@/lib/cursorPages';

import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import SnippetCreateDialog from './SnippetCreate/SnippetCreateDialog';
import SnippetCard from './SnippetCard/SnippetCard';
import { useCreateParam } from '@/hooks/useCreateParam';

const Snippets = () => {
  const [createOpen, setCreateOpen] = useCreateParam();
  const { data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useGetAllSnippetsInfinite({ limit: LIST_PAGE_SIZE }, { query: cursorPageOptions });
  const items = flattenPages(data);

  const newButton = (
    <Button onClick={() => setCreateOpen(true)}>
      <Plus /> New snippet
    </Button>
  );

  return (
    <Page>
      <PageHeader
        title="Snippets"
        description="Small pieces of code worth keeping: commands, helpers, configs."
        actions={newButton}
      />
      {isLoading ? (
        <CustomSpinner />
      ) : isError ? (
        <EmptyContent
          icon={<Braces />}
          title="Snippets didn't load"
          description="Check your connection and reload the page."
        />
      ) : items.length === 0 ? (
        <EmptyContent
          icon={<Braces />}
          title="No snippets yet"
          description="Save a command or helper you keep looking up."
          action={newButton}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((snippet) => (
              <SnippetCard key={snippet.id} snippet={snippet} />
            ))}
          </div>
          <LoadMore
            shown={items.length}
            total={totalFromPages(data)}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={() => void fetchNextPage()}
            noun="snippets"
          />
        </>
      )}
      <SnippetCreateDialog open={createOpen} onOpenChange={setCreateOpen} />
    </Page>
  );
};

export default Snippets;
