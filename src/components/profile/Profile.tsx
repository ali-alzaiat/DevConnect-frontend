import { useState } from 'react';
import { Link } from 'react-router';
import { Pencil, Trash2, UserRound } from 'lucide-react';
import { useCheckLoginStatus } from '@/api/generated/auth/auth';
import { useGetAllProjects } from '@/api/generated/projects/projects';
import { useGetAllArticles } from '@/api/generated/articles/articles';
import { useGetAllSnippets } from '@/api/generated/snippets/snippets';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import GithubMark from '@/components/general/GithubMark';
import { githubProfileUrl } from '@/lib/githubSignIn';
import KindIcon, { type ContentKind } from '@/components/general/KindIcon';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import EditProfileDialog from './EditProfileDialog';
import DeleteAccountDialog from './DeleteAccountDialog';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

const Profile = () => {
  const { data: user, isLoading, isError } = useCheckLoginStatus();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const projects = useGetAllProjects({ limit: 1 });
  const articles = useGetAllArticles({ limit: 1 });
  const snippets = useGetAllSnippets({ limit: 1 });

  if (isLoading || isError || !user) {
    return (
      <Page width="reading">
        <PageHeader crumbs={[{ label: 'Profile' }]} title="Profile" />
        {isLoading ? (
          <CustomSpinner />
        ) : (
          <EmptyContent
            icon={<UserRound />}
            title="Your profile didn't load"
            description="Check your connection and reload the page."
          />
        )}
      </Page>
    );
  }

  const work: { kind: ContentKind; label: string; href: string; total?: number }[] = [
    { kind: 'project', label: 'Projects', href: '/projects', total: projects.data?.meta.total },
    { kind: 'article', label: 'Articles', href: '/articles', total: articles.data?.meta.total },
    { kind: 'snippet', label: 'Snippets', href: '/snippets', total: snippets.data?.meta.total }
  ];

  return (
    <Page width="reading">
      <PageHeader
        title={
          <span className="flex items-center gap-5">
            <InitialsAvatar
              name={user.name}
              index={user.id}
              src={user.avatarUrl}
              className="size-16 rounded-xl sm:size-20"
              textSize="text-2xl"
              hideTooltip
            />
            <span className="min-w-0">{user.name}</span>
          </span>
        }
        actions={
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil /> Edit profile
          </Button>
        }
      />

      <dl
        className={cn(
          'grid gap-x-8 gap-y-5 border-y py-6',
          user.githubUsername ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
        )}
      >
        <div>
          <dt className="text-sm text-muted-foreground">Email</dt>
          <dd className="mt-1 truncate font-medium">{user.email}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Role</dt>
          <dd className="mt-1 font-medium capitalize">{user.role.toLowerCase()}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Member since</dt>
          <dd className="mt-1 font-medium">{formatDate(user.createdAt)}</dd>
        </div>
        {user.githubUsername && (
          <div>
            <dt className="text-sm text-muted-foreground">GitHub</dt>
            <dd className="mt-1 truncate font-medium">
              <a
                href={githubProfileUrl(user.githubUsername)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline"
              >
                <GithubMark className="size-4" />
                {user.githubUsername}
              </a>
            </dd>
          </div>
        )}
      </dl>

      <section className="mt-10" aria-labelledby="profile-work">
        <h2 id="profile-work" className="mb-4 text-lg font-semibold">
          Your work
        </h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {work.map((item) => (
            <li key={item.kind}>
              <Link
                to={item.href}
                className="flex items-center gap-3 rounded-xl border bg-card p-4 outline-none transition-colors hover:border-foreground/25 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <KindIcon kind={item.kind} />
                <span>
                  <span className="block text-2xl font-semibold tabular-nums leading-none">
                    {item.total ?? '–'}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{item.label}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-destructive/30 p-5"
        aria-labelledby="profile-delete"
      >
        <div>
          <h2 id="profile-delete" className="font-semibold">
            Delete account
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Permanently removes your account and your data. This can't be undone.
          </p>
        </div>
        <Button
          variant="outline"
          className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 /> Delete account
        </Button>
      </section>

      <EditProfileDialog open={editOpen} onOpenChange={setEditOpen} user={user} />
      <DeleteAccountDialog open={deleteOpen} onOpenChange={setDeleteOpen} />
    </Page>
  );
};

export default Profile;
