import { Link } from 'react-router';
import type { FollowPersonDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import FollowButton from '@/components/general/Follow/FollowButton';
import { useFollowPerson } from '@/hooks/api/useFollow';
import { timeAgo } from '@/lib/time-ago';

type PersonRowProps = {
  person: FollowPersonDto;
  /** "Followed" on a followers list, "Following since" on a following list */
  sinceLabel: string;
};

/** One person in a followers or following list, with their own follow button */
const PersonRow = ({ person, sinceLabel }: PersonRowProps) => {
  const follow = useFollowPerson(person.id);
  return (
    <li className="flex items-center gap-3 px-1 py-3">
      <Link
        to={person.isMe ? '/profile' : `/users/${person.id}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <InitialsAvatar name={person.name} index={person.id} className="size-9" hideTooltip />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium hover:underline underline-offset-4">
            {person.name}
            {person.isMe && <span className="ml-1.5 text-muted-foreground">(you)</span>}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {sinceLabel} {timeAgo(person.followedAt)}
          </span>
        </span>
      </Link>
      {!person.isMe && (
        <FollowButton
          size="sm"
          label={person.name}
          isFollowing={person.isFollowing}
          onToggle={follow.toggle}
          pending={follow.isPending}
        />
      )}
    </li>
  );
};

export default PersonRow;
