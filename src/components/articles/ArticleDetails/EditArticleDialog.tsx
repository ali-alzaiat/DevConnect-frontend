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
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { getGetArticleByIdQueryKey, useUpdateArticle } from '@/api/generated/articles/articles';
import { getGetMySeriesQueryKey } from '@/api/generated/series/series';
import { toast } from 'sonner';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSaveSeriesChoice } from '@/hooks/api/useSaveSeriesChoice';
import SeriesField from './SeriesField';
import type { SeriesChoice } from '../types';

type EditArticleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  article: {
    id: number;
    title: string;
    description: string;
    content: string;
    seriesId?: number | null;
  };
};

const formSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be less than 100 characters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(200, 'Description must be less than 200 characters'),
  content: z.string().min(1, 'Content is required')
});

const EditArticleDialog = ({ open, onOpenChange, article }: EditArticleDialogProps) => {
  const queryClient = useQueryClient();
  const { mutateAsync: updateArticle, isPending } = useUpdateArticle();
  const { resolveSeriesId, isPending: creatingSeries } = useSaveSeriesChoice();
  const [seriesChoice, setSeriesChoice] = useState<SeriesChoice>(
    article.seriesId ? { kind: 'existing', id: article.seriesId } : { kind: 'none' }
  );
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: article.title,
      description: article.description,
      content: article.content
    }
  });

  const newSeriesMissingName = seriesChoice.kind === 'new' && !seriesChoice.title.trim();

  const onSubmit = async (data: { title: string; description: string; content: string }) => {
    try {
      const seriesId = await resolveSeriesId(seriesChoice);
      await updateArticle({ id: article.id, data: { ...data, seriesId } });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getGetArticleByIdQueryKey(article.id) }),
        queryClient.invalidateQueries({ queryKey: getGetMySeriesQueryKey() })
      ]);
      toast.success('Article saved');
      onOpenChange(false);
    } catch {
      toast.error("Couldn't save the article. Try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit article</DialogTitle>
          <DialogDescription>Changes show up as soon as you save.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
            <SeriesField value={seriesChoice} onChange={setSeriesChoice} />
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
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || creatingSeries || newSeriesMissingName}>
                {isPending || creatingSeries ? 'Saving...' : 'Save changes'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditArticleDialog;
