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
import { useCreateArticle } from '@/api/generated/articles/articles';
import { getGetMySeriesQueryKey } from '@/api/generated/series/series';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSaveSeriesChoice } from '@/hooks/api/useSaveSeriesChoice';
import SeriesField from './SeriesField';
import type { SeriesChoice } from '../types';

type CreateArticleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const formSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be less than 100 characters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(200, 'Description must be less than 200 characters'),
  content: z.string().min(1, 'Content is required')
});

const CreateArticleDialog = ({ open, onOpenChange }: CreateArticleDialogProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutateAsync: createArticle, isPending } = useCreateArticle();
  const { resolveSeriesId, isPending: creatingSeries } = useSaveSeriesChoice();
  const [seriesChoice, setSeriesChoice] = useState<SeriesChoice>({ kind: 'none' });
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      content: ''
    }
  });

  const newSeriesMissingName = seriesChoice.kind === 'new' && !seriesChoice.title.trim();

  const onSubmit = async (data: { title: string; description: string; content: string }) => {
    try {
      const seriesId = await resolveSeriesId(seriesChoice);
      const article = await createArticle({ data: { ...data, seriesId } });
      if (seriesId) {
        await queryClient.invalidateQueries({ queryKey: getGetMySeriesQueryKey() });
      }
      toast.success('Article published');
      onOpenChange(false);
      form.reset();
      setSeriesChoice({ kind: 'none' });
      navigate(`/articles/${article.id}`);
    } catch {
      toast.error("Couldn't publish the article. Try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Write an article</DialogTitle>
          <DialogDescription>
            Markdown works in the content: headings, lists, links and code blocks.
          </DialogDescription>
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
                    <Input placeholder="Brief description of your article" {...field} />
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
                {isPending || creatingSeries ? 'Publishing...' : 'Publish'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateArticleDialog;
