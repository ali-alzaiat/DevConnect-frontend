import { Link } from 'react-router';
import { Hash } from 'lucide-react';
import type { FollowedTagDto } from '@/api/model';
import { useGetFollowedTags } from '@/api/generated/follows/follows';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import FollowButton from '@/components/general/Follow/FollowButton';
import { useFollowTagToggle } from '@/hooks/api/useFollow';
import { tagPath } from '@/lib/tags';

const TagRow = ({ tag }: { tag: FollowedTagDto }) => {
  const follow = useFollowTagToggle(tag.name);
  return (
    <li className="flex items-center gap-3 px-1 py-3">
      <Link
        to={tagPath(tag.name)}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary text-muted-foreground">
          <Hash className="size-4" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium hover:underline underline-offset-4">
            {tag.name}
          </span>
          <span className="block text-xs text-muted-foreground">
            {tag.followerCount} {tag.followerCount === 1 ? 'follower' : 'followers'}
          </span>
        </span>
      </Link>
      <FollowButton
        size="sm"
        label={`#${tag.name}`}
        isFollowing={tag.isFollowing}
        onToggle={follow.toggle}
        pending={follow.isPending}
      />
    </li>
  );
};

type FollowedTagsListProps = {
  userId: number;
  /** The profile's name, or null when it's your own profile */
  name: string | null;
};

/** The tags someone follows, A to Z */
const FollowedTagsList = ({ userId, name }: FollowedTagsListProps) => {
  const { data: tags, isLoading, isError } = useGetFollowedTags(userId);

  if (isLoading) return <CustomSpinner />;
  if (isError || !tags || tags.length === 0) {
    return (
      <EmptyContent
        icon={<Hash />}
        title={
          isError
            ? "Tags didn't load"
            : name
              ? `${name} doesn't follow any tags yet`
              : "You don't follow any tags yet"
        }
        description={
          isError
            ? 'Check your connection and try again.'
            : 'Open a tag on any article or snippet and follow it there.'
        }
      />
    );
  }

  return (
    <ul className="divide-y border-y">
      {tags.map((tag) => (
        <TagRow key={tag.name} tag={tag} />
      ))}
    </ul>
  );
};

export default FollowedTagsList;
