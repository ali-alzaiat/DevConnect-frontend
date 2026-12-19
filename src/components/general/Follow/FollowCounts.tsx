import { Link } from 'react-router';
import { cn } from '@/lib/utils';

type FollowCountsProps = {
  userId: number;
  followerCount: number;
  followingCount: number;
  followedTagCount: number;
  className?: string;
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "12 followers · 3 following · 5 tags", each opening that list on the profile */
const FollowCounts = ({
  userId,
  followerCount,
  followingCount,
  followedTagCount,
  className
}: FollowCountsProps) => {
  const items = [
    { tab: 'followers', text: plural(followerCount, 'follower', 'followers') },
    { tab: 'following', text: `${followingCount} following` },
    { tab: 'tags', text: plural(followedTagCount, 'tag', 'tags') }
  ];
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-4 gap-y-1 text-sm', className)}>
      {items.map((item) => {
        const [count, ...rest] = item.text.split(' ');
        return (
          <li key={item.tab}>
            <Link
              to={`/users/${userId}?tab=${item.tab}`}
              className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              <span className="font-semibold tabular-nums text-foreground">{count}</span>{' '}
              {rest.join(' ')}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default FollowCounts;
