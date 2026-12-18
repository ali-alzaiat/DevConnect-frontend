import { KanbanSquare } from 'lucide-react';
import ProjectCard from '@/components/projects/ProjectCard/ProjectCard';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { useGetAllProjectsInfinite } from '@/api/generated/projects/projects';
import LoadMore from '@/components/general/LoadMore';
import { cursorPageOptions, flattenPages, totalFromPages } from '@/lib/cursorPages';
import { cn } from '@/lib/utils';
import { ResultsGrid } from './ResultsGrid';
import { PAGE_SIZE } from './constants';
import type { ResultsProps } from './types';

const ProjectsResults = ({ query }: ResultsProps) => {
  const {
    data,
    isLoading,
    isError,
    isPlaceholderData,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage
  } = useGetAllProjectsInfinite(
    { limit: PAGE_SIZE, searchTerm: query || undefined },
    { query: cursorPageOptions }
  );

  if (isLoading) return <CustomSpinner />;
  const items = flattenPages(data);
  if (isError || items.length === 0)
    return (
      <EmptyContent
        icon={<KanbanSquare />}
        title={isError ? "Projects didn't load" : 'No projects found'}
        description={
          isError
            ? 'Check your connection and try again.'
            : query
              ? `Nothing matches "${query}". Try a shorter or different word.`
              : 'There are no projects yet.'
        }
      />
    );

  return (
    // Earlier results stay on screen, dimmed, while a new search loads
    <div
      aria-busy={isPlaceholderData}
      className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}
    >
      <ResultsGrid>
        {items.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </ResultsGrid>
      <LoadMore
        shown={items.length}
        total={totalFromPages(data)}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={() => void fetchNextPage()}
        noun="projects"
      />
    </div>
  );
};

export default ProjectsResults;
