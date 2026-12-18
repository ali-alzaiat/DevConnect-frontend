import { KanbanSquare, Plus } from 'lucide-react';
import { useGetAllProjects } from '@/api/generated/projects/projects';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import { Button } from '@/components/ui/button';
import ProjectCard from '../ProjectCard/ProjectCard';
import { ListScope } from '@/api/model';

type ProjectsListContentProps = {
  onCreate?: () => void;
  /** all (default) includes everyone's public projects; mine keeps yours and shared ones. */
  scope?: ListScope;
};

const ProjectsListContent = ({ onCreate, scope = ListScope.all }: ProjectsListContentProps) => {
  const {
    data: projects,
    isLoading,
    isError
  } = useGetAllProjects(scope === ListScope.mine ? { scope } : {});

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

  if (!projects?.data || projects.data.length === 0) {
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
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {projects.data.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
};

export default ProjectsListContent;
