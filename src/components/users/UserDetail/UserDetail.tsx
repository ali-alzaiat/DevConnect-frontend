import { useParams } from 'react-router';
import { UserRound } from 'lucide-react';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import GithubMark from '@/components/general/GithubMark';
import { githubProfileUrl } from '@/lib/githubSignIn';
import { cn } from '@/lib/utils';
import { useFindUserByID } from '@/api/generated/users/users';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

const UserDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: user, isLoading, isError } = useFindUserByID(Number(id));

  if (isLoading || isError || !user) {
    return (
      <Page width="reading">
        <PageHeader
          crumbs={[{ label: 'Explore', href: '/explore' }, { label: 'Person' }]}
          title="Person"
        />
        {isLoading ? (
          <CustomSpinner />
        ) : (
          <EmptyContent
            icon={<UserRound />}
            title={isError ? "This profile didn't load" : 'No one here'}
            description={
              isError
                ? 'Check your connection and reload the page.'
                : 'This account may have been deleted.'
            }
          />
        )}
      </Page>
    );
  }

  const name = user.name || 'Unknown';
  const role = (user.role ?? 'USER').toLowerCase();

  return (
    <Page width="reading">
      <PageHeader
        crumbs={[{ label: 'Explore', href: '/explore' }, { label: name }]}
        title={
          <span className="flex items-center gap-5">
            <InitialsAvatar
              name={name}
              index={Number(id)}
              src={user.avatarUrl}
              className="size-16 rounded-xl sm:size-20"
              textSize="text-2xl"
              hideTooltip
            />
            <span className="min-w-0">{name}</span>
          </span>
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
          <dd className="mt-1 truncate font-medium">
            <a href={`mailto:${user.email}`} className="hover:underline underline-offset-4">
              {user.email}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Role</dt>
          <dd className="mt-1 font-medium capitalize">{role}</dd>
        </div>
        {user.createdAt && (
          <div>
            <dt className="text-sm text-muted-foreground">Member since</dt>
            <dd className="mt-1 font-medium">{formatDate(user.createdAt)}</dd>
          </div>
        )}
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
    </Page>
  );
};

export default UserDetail;
