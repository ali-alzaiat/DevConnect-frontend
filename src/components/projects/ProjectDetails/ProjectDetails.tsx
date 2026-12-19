import { useState } from 'react';
import { useParams } from 'react-router';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { KanbanSquare } from 'lucide-react';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import TaskProgress from '@/components/general/TaskProgress';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import ProjectDetailsContent from './ProjectDetailsContent';
import { useGetProjectById } from '@/api/generated/projects/projects';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import { countTaskStatuses } from '@/lib/projectUtils';
import { getPersonId, getPersonName } from '@/lib/utils';
import { canEditItem } from '@/lib/permissions';
import { Button } from '@/components/ui/button';
import GithubMark from '@/components/general/GithubMark';
import ProjectRepo from '../ProjectRepo/ProjectRepo';
import LinkRepoDialog from '../ProjectRepo/LinkRepoDialog';
import { useLinkProjectRepo } from '@/hooks/api/useLinkProjectRepo';

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>();
  const projectId = Number(id);
  const { data: project, isLoading, isError } = useGetProjectById(projectId);
  const [repoDialogOpen, setRepoDialogOpen] = useState(false);
  const { linkRepo, isPending: isSavingRepo } = useLinkProjectRepo(projectId);

  if (isLoading || isError || !project) {
    return (
      <Page width="full">
        <PageHeader
          crumbs={[{ label: 'Projects', href: '/projects' }, { label: 'Project' }]}
          title="Project"
        />
        {isLoading ? (
          <CustomSpinner />
        ) : (
          <EmptyContent
            icon={<KanbanSquare />}
            title="This project didn't load"
            description="It may have been deleted, or the connection dropped. Go back to Projects and try again."
          />
        )}
      </Page>
    );
  }

  const owner = getPersonName(project.owner);
  const canEdit = canEditItem(project.permission);

  return (
    <DndProvider backend={HTML5Backend}>
      <Page width="full">
        <PageHeader
          crumbs={[{ label: 'Projects', href: '/projects' }, { label: project.title }]}
          title={project.title}
          description={project.description}
          actions={
            canEdit && (
              <Button variant="outline" size="sm" onClick={() => setRepoDialogOpen(true)}>
                <GithubMark />
                {project.repoUrl ? 'Change repository' : 'Link repository'}
              </Button>
            )
          }
          meta={
            <span className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <span className="flex items-center gap-2">
                <InitialsAvatar
                  name={owner}
                  index={getPersonId(project.owner)}
                  className="size-6"
                  textSize="text-[10px]"
                  hideTooltip
                />
                <span className="font-medium text-foreground">{owner}</span>
              </span>
              <TaskProgress
                counts={countTaskStatuses(project.tasks)}
                className="w-64 flex-row items-center gap-3 [&>p]:shrink-0"
              />
              {project.repoUrl && <ProjectRepo projectId={project.id} repoUrl={project.repoUrl} />}
            </span>
          }
        />
        <ProjectDetailsContent tasks={project.tasks ?? []} />
        {canEdit && (
          <LinkRepoDialog
            open={repoDialogOpen}
            onOpenChange={setRepoDialogOpen}
            repoUrl={project.repoUrl}
            isPending={isSavingRepo}
            onSave={linkRepo}
          />
        )}
      </Page>
    </DndProvider>
  );
};

export default ProjectDetails;
