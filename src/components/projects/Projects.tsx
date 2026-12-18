import { Plus } from 'lucide-react';
import PageHeader from '../general/PageHeader';
import Page from '../general/Page';
import { Button } from '../ui/button';
import ProjectsListContent from './ProjectsListContent/ProjectsListContent';
import CreateProjectDialog from './CreateProjectDialog';
import { useCreateParam } from '@/hooks/useCreateParam';

const Projects = () => {
  const [createOpen, setCreateOpen] = useCreateParam();

  return (
    <Page>
      <PageHeader
        title="Projects"
        description="Boards for the things you and your team are building."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus /> New project
          </Button>
        }
      />
      <ProjectsListContent onCreate={() => setCreateOpen(true)} />
      <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} />
    </Page>
  );
};

export default Projects;
