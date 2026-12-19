import { Bookmark } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { useListBookmarks } from '@/api/generated/bookmarks/bookmarks';
import { BookmarkType } from '@/api/model';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { Pagination } from '@/components/explore/Pagination';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ReadingListRow from './ReadingListRow';
import { PAGE_SIZE, parseReadingListParams, type ReadingListTab } from './readingListParams';

const emptyCopy: Record<ReadingListTab, { title: string; description: string }> = {
  all: {
    title: 'Nothing saved yet',
    description: 'Use the bookmark button on any article or snippet to keep it here for later.'
  },
  article: {
    title: 'No saved articles',
    description: 'Save an article with its bookmark button to read it later.'
  },
  snippet: {
    title: 'No saved snippets',
    description: 'Save a snippet with its bookmark button to find it again quickly.'
  }
};

const ReadingList = () => {
  const [params, setParams] = useSearchParams();
  const { tab, page } = parseReadingListParams(params);
  const { data, isLoading, isError } = useListBookmarks({
    page,
    limit: PAGE_SIZE,
    ...(tab === 'all' ? {} : { type: tab })
  });
  const items = data?.data ?? [];

  const update = (next: { tab?: ReadingListTab; page?: number }) => {
    setParams(
      (prev) => {
        const updated = new URLSearchParams(prev);
        const nextTab = next.tab ?? tab;
        const nextPage = next.page ?? 1;
        if (nextTab === 'all') updated.delete('type');
        else updated.set('type', nextTab);
        if (nextPage > 1) updated.set('page', String(nextPage));
        else updated.delete('page');
        return updated;
      },
      { replace: true }
    );
  };

  return (
    <Page>
      <PageHeader
        title="Reading list"
        description="Articles and snippets you saved for later, newest first."
      />
      <Tabs
        value={tab}
        onValueChange={(value) => update({ tab: value as ReadingListTab })}
        className="mb-6"
      >
        <TabsList aria-label="Show">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value={BookmarkType.article}>Articles</TabsTrigger>
          <TabsTrigger value={BookmarkType.snippet}>Snippets</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <CustomSpinner />
      ) : isError ? (
        <EmptyContent
          icon={<Bookmark />}
          title="Your reading list didn't load"
          description="Check your connection and reload the page."
        />
      ) : items.length === 0 ? (
        <EmptyContent icon={<Bookmark />} {...emptyCopy[tab]} />
      ) : (
        <div className="max-w-3xl">
          <div className="divide-y border-t">
            {items.map((bookmark) => (
              <ReadingListRow key={bookmark.id} bookmark={bookmark} />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            onPageChange={(next) => update({ page: next })}
          />
        </div>
      )}
    </Page>
  );
};

export default ReadingList;
