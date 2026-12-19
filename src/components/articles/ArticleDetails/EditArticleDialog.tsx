import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormDescription,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useUpdateArticle } from '@/api/generated/articles/articles';
import { toast } from 'sonner';
import VisibilityField from '@/components/general/Visibility/VisibilityField';
import { Visibility } from '@/api/model';
import { MAX_ARTICLE_TAGS, parseTagInput } from '@/lib/tags';
import CoverImageField from '@/components/articles/CoverImage/CoverImageField';
import { useArticleCover, type CoverChange } from '@/hooks/api/useArticleCover';

type EditArticleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  article: {
    id: number;
    title: string;
    description: string;
    content: string;
    tags: string[];
    visibility: Visibility;
    coverImageUrl?: string;
  };
  /** Editors who are not the owner can change the content but not who sees it. */
  canChangeVisibility?: boolean;
};

const formSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be less than 100 characters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(200, 'Description must be less than 200 characters'),
  content: z.string().min(1, 'Content is required'),
  tags: z
    .string()
    .refine(
      (value) => parseTagInput(value, Infinity).length <= MAX_ARTICLE_TAGS,
      `Use at most ${MAX_ARTICLE_TAGS} tags`
    ),
  visibility: z.enum([Visibility.PUBLIC, Visibility.UNLISTED, Visibility.PRIVATE])
});

type FormValues = z.infer<typeof formSchema>;

const EditArticleDialog = ({
  open,
  onOpenChange,
  article,
  canChangeVisibility = false
}: EditArticleDialogProps) => {
  const { mutateAsync: updateArticle, isPending } = useUpdateArticle();
  const { saveCover, isPending: isSavingCover } = useArticleCover();
  const [cover, setCover] = useState<CoverChange>();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: article.title,
      description: article.description,
      content: article.content,
      tags: article.tags.join(', '),
      visibility: article.visibility
    }
  });

  const onSubmit = async ({ visibility, tags, ...fields }: FormValues) => {
    const content = { ...fields, tags: parseTagInput(tags, MAX_ARTICLE_TAGS) };
    try {
      await updateArticle({
        id: article.id,
        data: canChangeVisibility ? { ...content, visibility } : content
      });
    } catch {
      toast.error("Couldn't save the article. Try again.");
      return;
    }
    try {
      await saveCover(article.id, cover);
      toast.success('Article saved');
      setCover(undefined);
      onOpenChange(false);
    } catch {
      toast.error("The changes are saved, but the cover image didn't upload. Try again.");
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // A picked cover that wasn't saved is dropped with the dialog
        if (!next) setCover(undefined);
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit article</DialogTitle>
          <DialogDescription>Changes show up as soon as you save.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <span className="text-sm font-medium">Cover image</span>
              <CoverImageField
                currentUrl={article.coverImageUrl}
                value={cover}
                onChange={setCover}
                disabled={isPending || isSavingCover}
              />
            </div>
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="A clear, specific title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input placeholder="Brief description" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content</FormLabel>
                  <FormControl>
                    <Textarea
                      className="w-full h-64 font-mono"
                      placeholder="Write your article content in Markdown..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tags</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. react, testing, career" {...field} />
                  </FormControl>
                  <FormDescription>
                    Up to 4, separated by commas. People who follow a tag see your article.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            {canChangeVisibility && (
              <FormField
                control={form.control}
                name="visibility"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Who can see it</FormLabel>
                    <FormControl>
                      <VisibilityField
                        value={field.value}
                        onChange={field.onChange}
                        noun="article"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || isSavingCover}>
                {isPending || isSavingCover ? 'Saving...' : 'Save changes'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditArticleDialog;
