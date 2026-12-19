import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useDeleteProfile } from '@/api/generated/users/users';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { clearAccessToken } from '@/lib/authSession';

type DeleteAccountDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const DeleteAccountDialog = ({ open, onOpenChange }: DeleteAccountDialogProps) => {
  const navigate = useNavigate();
  const { mutateAsync: deleteProfile, isPending } = useDeleteProfile();

  const handleDelete = async () => {
    try {
      await deleteProfile();
      clearAccessToken();
      toast.success('Account deleted');
      onOpenChange(false);
      navigate('/login');
    } catch {
      toast.error("Couldn't delete your account. Try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete your account? This action cannot be undone and all your
            data will be permanently removed.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
            {isPending ? 'Deleting...' : 'Delete account'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteAccountDialog;
