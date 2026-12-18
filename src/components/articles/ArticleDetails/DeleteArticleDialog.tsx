import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  useDeleteArticle,
  getGetAllArticlesInfiniteQueryKey,
  getGetAllArticlesQueryKey
} from '@/api/generated/articles/articles';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

type DeleteArticleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  articleId: number;
  onSuccess: () => void;
};

const DeleteArticleDialog = ({
  open,
  onOpenChange,
  articleId,
  onSuccess
}: DeleteArticleDialogProps) => {
  const queryClient = useQueryClient();
  const { mutateAsync: deleteArticle, isPending } = useDeleteArticle();

  const handleDelete = async () => {
    try {
      await deleteArticle({ id: articleId });
      queryClient.invalidateQueries({ queryKey: getGetAllArticlesQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetAllArticlesInfiniteQueryKey() });
      toast.success('Article deleted');
      onOpenChange(false);
      onSuccess();
    } catch {
      toast.error("Couldn't delete the article. Try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this article?</DialogTitle>
          <DialogDescription>
            It will be removed for everyone. This can't be undone.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
            {isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteArticleDialog;
