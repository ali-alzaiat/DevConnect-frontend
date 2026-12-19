import { useParams } from 'react-router';
import ProfileView from '@/components/profile/ProfileView';

/** Someone's profile, opened from Explore, search or a shared link */
const UserDetail = () => {
  const { id } = useParams<{ id: string }>();
  return (
    <ProfileView
      userId={Number(id)}
      crumbs={(profile) => [
        { label: 'Explore', href: '/explore' },
        { label: profile?.name ?? 'Person' }
      ]}
    />
  );
};

export default UserDetail;
