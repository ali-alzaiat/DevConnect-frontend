import { useGetProjectRepository } from '@/api/generated/projects/projects';
import ProjectRepoSummary from './ProjectRepoSummary';

type ProjectRepoProps = {
  projectId: number;
  repoUrl: string;
};

/** The linked repo's GitHub details for the project page header. */
const ProjectRepo = ({ projectId, repoUrl }: ProjectRepoProps) => {
  const { data, isLoading } = useGetProjectRepository(projectId, {
    // The server caches GitHub for 10 minutes; don't ask more often than that
    query: { staleTime: 5 * 60 * 1000, retry: false }
  });

  return <ProjectRepoSummary repoUrl={repoUrl} summary={data} isLoading={isLoading} />;
};

export default ProjectRepo;
