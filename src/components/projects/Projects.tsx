import { Plus } from 'lucide-react';
import PageHeader from '../general/PageHeader';
import Page from '../general/Page';
import { Button } from '../ui/button';
import ProjectsListContent from './ProjectsListContent/ProjectsListContent';
import CreateProjectDialog from './CreateProjectDialog';
import { useCreateParam } from '@/hooks/useCreateParam';
import ListScopeTabs from '@/components/general/Visibility/ListScopeTabs';
import { useListScope } from '@/hooks/useListScope';

const Projects = () => {
  const [createOpen, setCreateOpen] = useCreateParam();
  const [scope, setScope] = useListScope();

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
      <ListScopeTabs value={scope} onChange={setScope} className="mb-6" />
      <ProjectsListContent scope={scope} onCreate={() => setCreateOpen(true)} />
      <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} />
    </Page>
  );
};

export default Projects;
