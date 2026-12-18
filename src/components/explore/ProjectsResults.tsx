import { useState } from 'react';
import { KanbanSquare } from 'lucide-react';
import ProjectCard from '@/components/projects/ProjectCard/ProjectCard';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { useGetAllProjects } from '@/api/generated/projects/projects';
import { Pagination, ResultsGrid } from './Pagination';
import { PAGE_SIZE } from './constants';
import type { ResultsProps } from './types';

const ProjectsResults = ({ query }: ResultsProps) => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useGetAllProjects({
    page,
    limit: PAGE_SIZE,
    searchTerm: query || undefined
  });

  if (isLoading) return <CustomSpinner />;
  const items = data?.data ?? [];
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
    <>
      <ResultsGrid>
        {items.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </ResultsGrid>
      <Pagination page={page} totalPages={data?.meta.totalPages ?? 1} onPageChange={setPage} />
    </>
  );
};

export default ProjectsResults;
