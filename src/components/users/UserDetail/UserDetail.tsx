import { Link, useParams } from 'react-router';
import { Pencil, UserRound } from 'lucide-react';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import FollowButton from '@/components/general/Follow/FollowButton';
import FollowCounts from '@/components/general/Follow/FollowCounts';
import { Button } from '@/components/ui/button';
import { useGetUserProfile } from '@/api/generated/follows/follows';
import { useFollowPerson } from '@/hooks/api/useFollow';
import FollowTabs from '../FollowLists/FollowTabs';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

/** Anyone's public profile: name, follow button, counts and follow lists */
const UserDetail = () => {
  const { id } = useParams<{ id: string }>();
  const userId = Number(id);
  const { data: user, isLoading, isError } = useGetUserProfile(userId);
  const follow = useFollowPerson(userId);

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
                ? 'This account may have been deleted, or the connection dropped.'
                : 'This account may have been deleted.'
            }
          />
        )}
      </Page>
    );
  }

  const name = user.name || 'Unknown';

  return (
    <Page width="reading">
      <PageHeader
        crumbs={[{ label: 'Explore', href: '/explore' }, { label: name }]}
        title={
          <span className="flex items-center gap-5">
            <InitialsAvatar
              name={name}
              index={userId}
              className="size-16 rounded-xl sm:size-20"
              textSize="text-2xl"
              hideTooltip
            />
            <span className="min-w-0">{name}</span>
          </span>
        }
        meta={
          <span className="flex flex-col gap-2">
            <FollowCounts
              userId={userId}
              followerCount={user.followerCount}
              followingCount={user.followingCount}
              followedTagCount={user.followedTagCount}
            />
            <span>Member since {formatDate(user.createdAt)}</span>
          </span>
        }
        actions={
          user.isMe ? (
            <Button variant="outline" asChild>
              <Link to="/profile">
                <Pencil /> Your profile
              </Link>
            </Button>
          ) : (
            <FollowButton
              label={name}
              isFollowing={user.isFollowing}
              onToggle={follow.toggle}
              pending={follow.isPending}
            />
          )
        }
      />
      <FollowTabs
        userId={userId}
        followerCount={user.followerCount}
        followingCount={user.followingCount}
        followedTagCount={user.followedTagCount}
        name={user.isMe ? null : name}
      />
    </Page>
  );
};

export default UserDetail;
