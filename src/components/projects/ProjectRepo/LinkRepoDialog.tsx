import { useState } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toCanonicalGithubRepoUrl } from '@/lib/githubRepo';

type LinkRepoDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The current link, if any; enables "Unlink". */
  repoUrl?: string | null;
  isPending?: boolean;
  /** Called with the canonical address, or null to unlink. */
  onSave: (repoUrl: string | null) => Promise<unknown>;
};

/** Mounts each time the dialog opens, so it starts from the current link. */
const LinkRepoForm = ({
  onOpenChange,
  repoUrl,
  isPending,
  onSave
}: Omit<LinkRepoDialogProps, 'open'>) => {
  const [value, setValue] = useState(repoUrl ?? '');
  const [error, setError] = useState<string | null>(null);

  const save = async (next: string | null) => {
    try {
      await onSave(next);
      toast.success(next ? 'Repository linked' : 'Repository unlinked');
      onOpenChange(false);
    } catch {
      toast.error("Couldn't save the repository. Try again.");
    }
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const canonical = toCanonicalGithubRepoUrl(value);
    if (!canonical) {
      setError('Paste a GitHub repository address, like https://github.com/owner/repo');
      return;
    }
    void save(canonical);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor="repo-url">Repository</Label>
        <Input
          id="repo-url"
          autoFocus
          placeholder="https://github.com/owner/repo"
          value={value}
          aria-invalid={!!error}
          aria-describedby={error ? 'repo-url-error' : undefined}
          onChange={(event) => {
            setValue(event.target.value);
            setError(null);
          }}
        />
        {error && (
          <p id="repo-url-error" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
      <DialogFooter className="gap-3 sm:justify-between">
        {repoUrl ? (
          <Button
            type="button"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            disabled={isPending}
            onClick={() => void save(null)}
          >
            Unlink
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </DialogFooter>
    </form>
  );
};

const LinkRepoDialog = ({ open, onOpenChange, ...formProps }: LinkRepoDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>
          {formProps.repoUrl ? 'Change repository' : 'Link a GitHub repository'}
        </DialogTitle>
        <DialogDescription>
          Everyone who can see this project gets a link to the code, with its stars, language and
          latest commit. Only public repositories show details.
        </DialogDescription>
      </DialogHeader>
      <LinkRepoForm onOpenChange={onOpenChange} {...formProps} />
    </DialogContent>
  </Dialog>
);

export default LinkRepoDialog;
