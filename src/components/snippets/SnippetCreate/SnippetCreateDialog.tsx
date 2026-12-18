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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import type { SnippetLanguage, SnippetResponseDTO } from '@/api/model';
import { useCreateSnippet } from '@/hooks/api/useCreateSnippet';
import { useUpdateSnippet } from '@/hooks/api/useUpdateSnippet';
import { parseSnippetCode } from '@/lib/snippetCode';
import { SNIPPET_LANGUAGE_OPTIONS, toSnippetLanguage } from '@/lib/snippetLanguages';
import { toast } from 'sonner';

const formSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  code: z.string().min(1, 'Code is required'),
  /** Empty until a language is picked. */
  language: z.string().optional(),
  tags: z.string().optional()
});

type FormValues = z.infer<typeof formSchema>;

interface SnippetCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Pass a snippet to edit it instead of creating a new one. */
  snippet?: SnippetResponseDTO;
}

const valuesFor = (snippet?: SnippetResponseDTO): FormValues => ({
  name: snippet?.name ?? '',
  description: snippet?.description ?? '',
  code: snippet?.code ?? '',
  // Older snippets have no saved language; fall back to their fence label
  language:
    toSnippetLanguage(snippet?.language) ??
    toSnippetLanguage(parseSnippetCode(snippet?.code).language) ??
    '',
  tags: snippet?.tags?.join(', ') ?? ''
});

/** Creates a snippet, or edits one when `snippet` is given. */
const SnippetCreateDialog = ({ open, onOpenChange, snippet }: SnippetCreateDialogProps) => {
  const { mutateAsync: createSnippet, isPending: isCreating } = useCreateSnippet();
  const { mutateAsync: updateSnippet, isPending: isUpdating } = useUpdateSnippet();
  const isPending = isCreating || isUpdating;
  const isEdit = Boolean(snippet);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: valuesFor(snippet),
    values: snippet ? valuesFor(snippet) : undefined
  });

  const onSubmit = async (data: FormValues) => {
    const body = {
      name: data.name,
      code: data.code,
      language: (data.language || null) as SnippetLanguage | null,
      tags: data.tags
        ? data.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
      description: data.description ?? ''
    };
    try {
      if (snippet) {
        await updateSnippet({ id: snippet.id, data: body });
        toast.success('Snippet updated');
      } else {
        await createSnippet({ data: body });
        toast.success('Snippet saved');
        form.reset();
      }
      onOpenChange(false);
    } catch {
      toast.error("Couldn't save the snippet. Try again.");
    }
  };

  /** Picks the language from a pasted markdown fence if none is chosen yet. */
  const onCodeChange = (code: string) => {
    if (!form.getValues('language')) {
      const fenced = toSnippetLanguage(parseSnippetCode(code).language);
      if (fenced) form.setValue('language', fenced);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit snippet' : 'New snippet'}</DialogTitle>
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
                      onChange={(event) => {
                        field.onChange(event);
                        onCodeChange(event.target.value);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Language</FormLabel>
                  <Select value={field.value || undefined} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full sm:w-60">
                        <SelectValue placeholder="Choose a language" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-72">
                      {SNIPPET_LANGUAGE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">Used to color the code.</p>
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
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : isEdit ? 'Save changes' : 'Save snippet'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default SnippetCreateDialog;
