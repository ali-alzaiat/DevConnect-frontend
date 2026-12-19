import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmText: string;
  cancelText?: string;
  /** "destructive" (red, the default) for actions that delete or remove things. */
  variant?: 'destructive' | 'default';
  isPending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * A small "are you sure?" dialog for actions that can't be undone, such as
 * deleting something. Controlled: the caller owns `open`.
 */
const ConfirmDialog = ({
  open,
  title,
  description,
  confirmText,
  cancelText = 'Cancel',
  variant = 'destructive',
  isPending = false,
  onConfirm,
  onCancel
}: ConfirmDialogProps) => (
  <AlertDialog open={open} onOpenChange={(next) => !next && onCancel()}>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <Button variant="outline" onClick={onCancel}>
          {cancelText}
        </Button>
        <Button variant={variant} disabled={isPending} onClick={onConfirm}>
          {confirmText}
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

export default ConfirmDialog;
