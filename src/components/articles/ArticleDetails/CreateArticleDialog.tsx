import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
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
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import VisibilityField from '@/components/general/Visibility/VisibilityField';
import { DEFAULT_VISIBILITY } from '@/components/general/Visibility/constants';
import { ArticleStatus, Visibility } from '@/api/model';
import { defaultScheduleTime, formatPublishTime, isValidScheduleTime } from '@/lib/publishing';
import { cn } from '@/lib/utils';
import PublishTimeField from '../Publishing/PublishTimeField';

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
  content: z.string().min(1, 'Content is required'),
  visibility: z.enum([Visibility.PUBLIC, Visibility.UNLISTED, Visibility.PRIVATE]),
  when: z.enum(['now', 'later']),
  publishAt: z.date()
});

const WHEN_OPTIONS = [
  { value: 'now', label: 'Publish now' },
  { value: 'later', label: 'Schedule for later' }
] as const;

type FormValues = z.infer<typeof formSchema>;

const CreateArticleDialog = ({ open, onOpenChange }: CreateArticleDialogProps) => {
  const navigate = useNavigate();
  const { mutateAsync: createArticle, isPending } = useCreateArticle();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      content: '',
      visibility: DEFAULT_VISIBILITY,
      when: 'now',
      publishAt: defaultScheduleTime()
    }
  });
  // Which button sent the form, so only that one shows "Saving..."
  const [saving, setSaving] = useState<ArticleStatus>();

  const when = useWatch({ control: form.control, name: 'when' });

  const save = async (values: FormValues, status: ArticleStatus) => {
    const { title, description, content, visibility, publishAt } = values;
    const fields = { title, description, content, visibility };
    setSaving(status);
    try {
      const article = await createArticle({
        data: {
          ...fields,
          status,
          ...(status === ArticleStatus.SCHEDULED && { publishAt: publishAt.toISOString() })
        }
      });
      toast.success(
        status === ArticleStatus.DRAFT
          ? 'Draft saved'
          : status === ArticleStatus.SCHEDULED
            ? `Scheduled for ${formatPublishTime(publishAt)}`
            : 'Article published',
        status === ArticleStatus.PUBLISHED
          ? undefined
          : { description: 'Only you can see it for now.' }
      );
      onOpenChange(false);
      form.reset();
      navigate(`/articles/${article.id}`);
    } catch {
      toast.error(
        status === ArticleStatus.DRAFT
          ? "Couldn't save the draft. Try again."
          : "Couldn't publish the article. Try again."
      );
    } finally {
      setSaving(undefined);
    }
  };

  const onSubmit = (data: FormValues) => {
    if (data.when === 'later' && !isValidScheduleTime(data.publishAt)) {
      form.setError('publishAt', { message: 'Pick a time at least a minute from now.' });
      return;
    }
    return save(data, data.when === 'later' ? ArticleStatus.SCHEDULED : ArticleStatus.PUBLISHED);
  };

  /** A draft only needs a title; the rest can be finished later. */
  const saveDraft = async () => {
    if (!(await form.trigger('title'))) return;
    await save(form.getValues(), ArticleStatus.DRAFT);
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
              name="visibility"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Who can see it</FormLabel>
                  <FormControl>
                    <VisibilityField value={field.value} onChange={field.onChange} noun="article" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="when"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>When</FormLabel>
                  <div role="radiogroup" aria-label="When to publish" className="flex gap-2">
                    {WHEN_OPTIONS.map((option) => (
                      <label
                        key={option.value}
                        className={cn(
                          'flex cursor-pointer items-center rounded-md border px-3 py-1.5 text-sm transition-colors hover:border-foreground/25',
                          'has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
                          field.value === option.value &&
                            'border-primary bg-primary/5 font-medium hover:border-primary'
                        )}
                      >
                        <input
                          type="radio"
                          name={field.name}
                          value={option.value}
                          checked={field.value === option.value}
                          onChange={() => field.onChange(option.value)}
                          className="sr-only"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                </FormItem>
              )}
            />
            {when === 'later' && (
              <FormField
                control={form.control}
                name="publishAt"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <PublishTimeField
                      value={field.value}
                      onChange={(next) => {
                        field.onChange(next);
                        form.clearErrors('publishAt');
                      }}
                      error={fieldState.error?.message}
                    />
                  </FormItem>
                )}
              />
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="button" variant="outline" onClick={saveDraft} disabled={isPending}>
                {saving === ArticleStatus.DRAFT ? 'Saving...' : 'Save draft'}
              </Button>
              <Button type="submit" disabled={isPending}>
                {saving && saving !== ArticleStatus.DRAFT
                  ? 'Saving...'
                  : when === 'later'
                    ? 'Schedule'
                    : 'Publish'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateArticleDialog;
