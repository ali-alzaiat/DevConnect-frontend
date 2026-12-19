import { useState } from 'react';
import { Braces } from 'lucide-react';
import SnippetCard from '@/components/snippets/SnippetCard/SnippetCard';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { useGetAllSnippets } from '@/api/generated/snippets/snippets';
import { Pagination, ResultsGrid } from './Pagination';
import { PAGE_SIZE } from './constants';
import type { ResultsProps } from './types';

const SnippetsResults = ({ query }: ResultsProps) => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useGetAllSnippets({
    page,
    limit: PAGE_SIZE,
    q: query || undefined
  });

  if (isLoading) return <CustomSpinner />;
  const items = data?.data ?? [];
  if (isError || items.length === 0)
    return (
      <EmptyContent
        icon={<Braces />}
        title={isError ? "Snippets didn't load" : 'No snippets found'}
        description={
          isError
            ? 'Check your connection and try again.'
            : query
              ? `Nothing matches "${query}". Try a shorter or different word.`
              : 'There are no snippets yet.'
        }
      />
    );

  return (
    <>
      <ResultsGrid>
        {items.map((snippet) => (
          <SnippetCard key={snippet.id} snippet={snippet} previewLines={5} />
        ))}
      </ResultsGrid>
      <Pagination page={page} totalPages={data?.meta.totalPages ?? 1} onPageChange={setPage} />
    </>
  );
};

export default SnippetsResults;
