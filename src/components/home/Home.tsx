import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Braces, KanbanSquare, NotebookPen, PenLine, Plus } from 'lucide-react';
import { useCheckLoginStatus } from '@/api/generated/auth/auth';
import { useGetAllProjects } from '@/api/generated/projects/projects';
import { useGetAllArticles } from '@/api/generated/articles/articles';
import { useGetAllSnippets } from '@/api/generated/snippets/snippets';
import { ListScope } from '@/api/model';
import Page from '../general/Page';
import { CustomSpinner } from '../general/CustomSpinner';
import { Button } from '../ui/button';
import ProjectCard from '../projects/ProjectCard/ProjectCard';
import ArticleRow from '../articles/ArticleRow/ArticleRow';
import SnippetCard from '../snippets/SnippetCard/SnippetCard';

const greeting = (hour: number) => {
  if (hour < 5) return 'Working late';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

type SectionProps = {
  title: string;
  href: string;
  isLoading: boolean;
  isEmpty: boolean;
  empty: ReactNode;
  children: ReactNode;
};

const Section = ({ title, href, isLoading, isEmpty, empty, children }: SectionProps) => (
  <section aria-labelledby={`home-${href}`}>
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 id={`home-${href}`} className="text-lg font-semibold tracking-[-0.01em]">
        {title}
      </h2>
      <Link
        to={href}
        className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        See all
      </Link>
    </div>
    {isLoading ? (
      <CustomSpinner />
    ) : isEmpty ? (
      <div className="rounded-xl border border-dashed px-5 py-8 text-sm text-muted-foreground">
        {empty}
      </div>
    ) : (
      children
    )}
  </section>
);

const Home = () => {
  const { data: user } = useCheckLoginStatus();
  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const now = new Date();
  const today = now.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  const projects = useGetAllProjects({
    limit: 4,
    sortBy: 'updatedAt',
    sortOrder: 'desc',
    scope: ListScope.mine
  });
  const articles = useGetAllArticles({ limit: 4 });
  const snippets = useGetAllSnippets({ limit: 3 });

  const projectList = projects.data?.data ?? [];
  const articleList = articles.data?.data ?? [];
  const snippetList = snippets.data?.data ?? [];

  return (
    <Page>
      <header className="flex flex-wrap items-end justify-between gap-6 pb-10">
        <div>
          <p className="text-sm text-muted-foreground">{today}</p>
          <h1 className="title-display mt-2 text-5xl sm:text-6xl">
            {greeting(now.getHours())}, {firstName}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/projects?new=1">
              <Plus /> New project
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/articles?new=1">
              <PenLine /> Write
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/snippets?new=1">
              <Braces /> Save a snippet
            </Link>
          </Button>
        </div>
      </header>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-12">
          <Section
            title="Projects in motion"
            href="/projects"
            isLoading={projects.isLoading}
            isEmpty={projectList.length === 0}
            empty={
              <span className="flex items-center gap-3">
                <KanbanSquare className="size-4 text-project" />
                Your projects and their progress will show up here.
              </span>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {projectList.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </Section>

          <Section
            title="Latest articles"
            href="/articles"
            isLoading={articles.isLoading}
            isEmpty={articleList.length === 0}
            empty={
              <span className="flex items-center gap-3">
                <NotebookPen className="size-4 text-article" />
                Nothing written yet. Articles from you and your team land here.
              </span>
            }
          >
            <div className="divide-y border-y">
              {articleList.map((article) => (
                <ArticleRow key={article.id} article={article} />
              ))}
            </div>
          </Section>
        </div>

        <aside className="min-w-0">
          <Section
            title="Recent snippets"
            href="/snippets"
            isLoading={snippets.isLoading}
            isEmpty={snippetList.length === 0}
            empty={
              <span className="flex items-center gap-3">
                <Braces className="size-4 text-snippet" />
                Snippets you save show up here.
              </span>
            }
          >
            <div className="flex flex-col gap-4">
              {snippetList.map((snippet) => (
                <SnippetCard key={snippet.id} snippet={snippet} previewLines={5} />
              ))}
            </div>
          </Section>
        </aside>
      </div>
    </Page>
  );
};

export default Home;
