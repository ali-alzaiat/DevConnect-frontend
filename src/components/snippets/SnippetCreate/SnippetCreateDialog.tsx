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
import { useCreateSnippet } from '@/hooks/api/useCreateSnippet';
import { toast } from 'sonner';
import VisibilityField from '@/components/general/Visibility/VisibilityField';
import { DEFAULT_VISIBILITY } from '@/components/general/Visibility/constants';
import { Visibility } from '@/api/model';

const formSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  code: z.string().min(1, 'Code is required'),
  tags: z.string().optional(),
  visibility: z.enum([Visibility.PUBLIC, Visibility.UNLISTED, Visibility.PRIVATE])
});

type FormValues = z.infer<typeof formSchema>;

interface SnippetCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SnippetCreateDialog = ({ open, onOpenChange }: SnippetCreateDialogProps) => {
  const { mutateAsync: createSnippet, isPending } = useCreateSnippet();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      code: '',
      tags: '',
      visibility: DEFAULT_VISIBILITY
    }
  });

  const onSubmit = async (data: FormValues) => {
    try {
      await createSnippet({
        data: {
          name: data.name,
          code: data.code,
          tags: data.tags
            ? data.tags
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean)
            : [],
          description: data.description ?? '',
          visibility: data.visibility
        }
      });
      toast.success('Snippet saved');
      form.reset();
      onOpenChange(false);
    } catch {
      toast.error("Couldn't save the snippet. Try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>New snippet</DialogTitle>
          <DialogDescription>
            Paste the code as it is. Tags make it easier to find later.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. React debounce hook" {...field} />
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
                    <Input placeholder="Brief description of the snippet" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Code</FormLabel>
                  <FormControl>
                    <Textarea
                      className="min-h-[200px] font-mono text-sm"
                      placeholder="Paste your code here..."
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
                    <Input placeholder="e.g. React, TypeScript, hooks" {...field} />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">Comma-separated list of tags</p>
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
                    <VisibilityField value={field.value} onChange={field.onChange} noun="snippet" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="px-4 py-2 text-sm rounded-md border hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="px-4 py-2 text-sm rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isPending ? 'Saving...' : 'Save snippet'}
              </button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default SnippetCreateDialog;
