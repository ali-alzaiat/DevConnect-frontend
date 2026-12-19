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
  FormDescription,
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
import { Visibility } from '@/api/model';
import { parseTagInput } from '@/lib/tags';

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
  tags: z.string(),
  visibility: z.enum([Visibility.PUBLIC, Visibility.UNLISTED, Visibility.PRIVATE])
});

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
      tags: '',
      visibility: DEFAULT_VISIBILITY
    }
  });

  const visibility = useWatch({ control: form.control, name: 'visibility' });

  const onSubmit = async (data: FormValues) => {
    try {
      const article = await createArticle({
        data: { ...data, tags: parseTagInput(data.tags) }
      });
      toast.success(data.visibility === Visibility.PRIVATE ? 'Article saved' : 'Article published');
      onOpenChange(false);
      form.reset();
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
                    Up to 10, separated by commas. People who follow a tag see your article.
                  </FormDescription>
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
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : visibility === Visibility.PRIVATE ? 'Save' : 'Publish'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateArticleDialog;
