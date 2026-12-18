import { Link } from 'react-router';
import { usePrefetchProject } from '@/hooks/api/usePrefetchOnIntent';
import type { ProjectResponseDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import TaskProgress from '@/components/general/TaskProgress';
import { countTaskStatuses } from '@/lib/projectUtils';
import { getPersonId, getPersonName } from '@/lib/utils';
import { timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';

type ProjectCardProps = {
  project: ProjectResponseDto;
  className?: string;
};

/** A project with its board's progress, owner and last update. */
const ProjectCard = ({ project, className }: ProjectCardProps) => {
  const owner = getPersonName(project.owner);
  const counts = countTaskStatuses(project.tasks);
  const prefetchHandlers = usePrefetchProject(project.id);

  return (
    <Link
      to={`/projects/${project.id}`}
      {...prefetchHandlers}
      state={{ projectName: project.title, projectDescription: project.description }}
      className={cn(
        'group flex flex-col gap-5 rounded-xl border bg-card p-5 outline-none transition-colors hover:border-foreground/25 focus-visible:ring-[3px] focus-visible:ring-ring/50',
        className
      )}
    >
      <div className="min-w-0">
        <h3 className="truncate text-[1.05rem] font-semibold tracking-[-0.01em] group-hover:underline group-hover:underline-offset-4 group-hover:decoration-1">
          {project.title}
        </h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted-foreground">
          {project.description || 'No description yet.'}
        </p>
      </div>
      <TaskProgress counts={counts} />
      <div className="mt-auto flex items-center gap-2 text-xs text-muted-foreground">
        <InitialsAvatar
          name={owner}
          index={getPersonId(project.owner)}
          className="size-5"
          textSize="text-[9px]"
          hideTooltip
        />
        <span className="truncate">{owner}</span>
        <span className="ml-auto shrink-0">Updated {timeAgo(project.updatedAt)}</span>
      </div>
    </Link>
  );
};

export default ProjectCard;
