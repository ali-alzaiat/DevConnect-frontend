import { useState } from 'react';
import { UsersRound } from 'lucide-react';
import { useGetFollowers, useGetFollowing } from '@/api/generated/follows/follows';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { Pagination } from '@/components/explore/Pagination';
import PersonRow from './PersonRow';

const PAGE_SIZE = 20;

type PeopleListProps = {
  userId: number;
  kind: 'followers' | 'following';
  /** The profile's name, or null when it's your own profile */
  name: string | null;
};

/** A paged list of the people who follow someone, or whom they follow */
const PeopleList = ({ userId, kind, name }: PeopleListProps) => {
  const [page, setPage] = useState(1);
  const params = { page, limit: PAGE_SIZE };
  const followers = useGetFollowers(userId, params, { query: { enabled: kind === 'followers' } });
  const following = useGetFollowing(userId, params, { query: { enabled: kind === 'following' } });
  const { data, isLoading, isError } = kind === 'followers' ? followers : following;

  if (isLoading) return <CustomSpinner />;
  const people = data?.data ?? [];
  if (isError || people.length === 0) {
    const who = name ?? 'You';
    return (
      <EmptyContent
        icon={<UsersRound />}
        title={
          isError
            ? "This list didn't load"
            : kind === 'followers'
              ? 'No followers yet'
              : `${who} ${name ? "doesn't" : "don't"} follow anyone yet`
        }
        description={
          isError
            ? 'Check your connection and try again.'
            : kind === 'followers'
              ? 'People who follow this profile show up here.'
              : 'Follow people from their profile to see their new work first.'
        }
      />
    );
  }

  return (
    <>
      <ul className="divide-y border-y">
        {people.map((person) => (
          <PersonRow
            key={person.id}
            person={person}
            sinceLabel={kind === 'followers' ? 'Followed' : 'Following since'}
          />
        ))}
      </ul>
      <Pagination page={page} totalPages={data?.meta.totalPages ?? 1} onPageChange={setPage} />
    </>
  );
};

export default PeopleList;
