import { useSearchParams } from 'react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PeopleList from './PeopleList';
import FollowedTagsList from './FollowedTagsList';

const TABS = ['followers', 'following', 'tags'] as const;
type FollowTab = (typeof TABS)[number];

type FollowTabsProps = {
  userId: number;
  followerCount: number;
  followingCount: number;
  followedTagCount: number;
  /** The profile's name, or null when it's your own profile */
  name: string | null;
};

/** Followers, Following and Tags lists; the open tab lives in ?tab= so counts can link to it */
const FollowTabs = ({
  userId,
  followerCount,
  followingCount,
  followedTagCount,
  name
}: FollowTabsProps) => {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab') as FollowTab | null;
  const tab: FollowTab = requested && TABS.includes(requested) ? requested : 'followers';

  const select = (next: string) =>
    setParams(
      (prev) => {
        prev.set('tab', next);
        return prev;
      },
      { replace: true }
    );

  return (
    <Tabs value={tab} onValueChange={select} className="mt-10">
      <TabsList variant="line" aria-label="Connections">
        <TabsTrigger value="followers">
          Followers <span className="tabular-nums text-muted-foreground">{followerCount}</span>
        </TabsTrigger>
        <TabsTrigger value="following">
          Following <span className="tabular-nums text-muted-foreground">{followingCount}</span>
        </TabsTrigger>
        <TabsTrigger value="tags">
          Tags <span className="tabular-nums text-muted-foreground">{followedTagCount}</span>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="followers" className="mt-4">
        <PeopleList userId={userId} kind="followers" name={name} />
      </TabsContent>
      <TabsContent value="following" className="mt-4">
        <PeopleList userId={userId} kind="following" name={name} />
      </TabsContent>
      <TabsContent value="tags" className="mt-4">
        <FollowedTagsList userId={userId} name={name} />
      </TabsContent>
    </Tabs>
  );
};

export default FollowTabs;
