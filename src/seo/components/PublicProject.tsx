import type { PublicProjectDto, TaskStatus } from '@/api/model';
import Byline from './Byline';

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: 'TO_DO', label: 'To do' },
  { status: 'IN_PROGRESS', label: 'In progress' },
  { status: 'DONE', label: 'Done' }
];

const PublicProject = ({ project }: { project: PublicProjectDto }) => {
  const countOf = (status: TaskStatus) =>
    project.taskCounts.find((c) => c.status === status)?.count ?? 0;
  return (
    <article>
      <header className="mb-8">
        <p className="text-sm font-medium text-muted-foreground">Project</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">{project.title}</h1>
        {project.description && (
          <p className="mt-3 text-lg text-muted-foreground">{project.description}</p>
        )}
        <div className="mt-5">
          <Byline person={project.owner} date={project.updatedAt} />
        </div>
      </header>
      <dl className="grid grid-cols-3 gap-3">
        {COLUMNS.map(({ status, label }) => (
          <div key={status} className="rounded-lg border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{countOf(status)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-sm text-muted-foreground">Sign in to see the board and its tasks.</p>
    </article>
  );
};

export default PublicProject;
