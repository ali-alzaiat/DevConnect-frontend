import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useCheckLoginStatus } from '@/api/generated/auth/auth';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { Button } from '@/components/ui/button';
import DeleteAccountDialog from './DeleteAccountDialog';
import ProfileView from './ProfileView';

/** Your own profile, with editing and account deletion */
const Profile = () => {
  const { data: user, isLoading } = useCheckLoginStatus();
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (isLoading || !user) {
    return (
      <Page width="reading">
        <PageHeader crumbs={[{ label: 'Profile' }]} title="Profile" />
        <CustomSpinner />
      </Page>
    );
  }

  return (
    <ProfileView userId={user.id} crumbs={() => [{ label: 'Profile' }]}>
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
      <DeleteAccountDialog open={deleteOpen} onOpenChange={setDeleteOpen} />
    </ProfileView>
  );
};

export default Profile;
