import { KanbanSquare, Plus } from 'lucide-react';
import { useGetAllProjectsInfinite } from '@/api/generated/projects/projects';
import LoadMore from '@/components/general/LoadMore';
import { LIST_PAGE_SIZE, cursorPageOptions, flattenPages, totalFromPages } from '@/lib/cursorPages';

import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import { Button } from '@/components/ui/button';
import ProjectCard from '../ProjectCard/ProjectCard';

type ProjectsListContentProps = {
  onCreate?: () => void;
};

const ProjectsListContent = ({ onCreate }: ProjectsListContentProps) => {
  const { data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useGetAllProjectsInfinite({ limit: LIST_PAGE_SIZE }, { query: cursorPageOptions });
  const items = flattenPages(data);

  if (isLoading) return <CustomSpinner />;

  if (isError) {
    return (
      <EmptyContent
        icon={<KanbanSquare />}
        title="Projects didn't load"
        description="Check your connection and reload the page."
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyContent
        icon={<KanbanSquare />}
        title="No projects yet"
        description="A project gives you a board with to do, in progress and done columns."
        action={
          onCreate && (
            <Button onClick={onCreate}>
              <Plus /> New project
            </Button>
          )
        }
      />
    );
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
      <LoadMore
        shown={items.length}
        total={totalFromPages(data)}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={() => void fetchNextPage()}
        noun="projects"
      />
    </>
  );
};

export default ProjectsListContent;
