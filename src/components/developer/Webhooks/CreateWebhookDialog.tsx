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
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { CreateWebhookDtoEventsItem } from '@/api/model';
import { useCreateWebhook } from '@/hooks/api/useWebhooks';
import { getErrorMessage } from '@/lib/utils';
import SecretReveal from '../SecretReveal';
import { WEBHOOK_EVENT_GROUPS } from '../constants';

type CreateWebhookDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const DEFAULT_EVENTS: CreateWebhookDtoEventsItem[] = ['article.published', 'snippet.published'];

/** Two steps: URL and events; then the signing secret, shown once. */
const CreateWebhookDialog = ({ open, onOpenChange }: CreateWebhookDialogProps) => {
  const [url, setUrl] = useState('');
  const [events, setEvents] = useState<CreateWebhookDtoEventsItem[]>(DEFAULT_EVENTS);
  const [secret, setSecret] = useState<string | null>(null);
  const { mutateAsync: createWebhook, isPending } = useCreateWebhook();

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      setSecret(null);
      setUrl('');
      setEvents(DEFAULT_EVENTS);
    }
  };

  const toggleEvent = (event: CreateWebhookDtoEventsItem, checked: boolean) =>
    setEvents((current) =>
      checked ? [...current, event] : current.filter((value) => value !== event)
    );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const created = await createWebhook({ data: { url: url.trim(), events } });
      setSecret(created.secret);
    } catch (error) {
      toast.error(getErrorMessage(error as Error));
    }
  };

  const canSubmit = url.trim().length > 0 && events.length > 0 && !isPending;

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-lg">
        {secret ? (
          <>
            <DialogHeader>
              <DialogTitle>Webhook added</DialogTitle>
              <DialogDescription>
                Every delivery is signed with this secret in the{' '}
                <code className="font-mono">X-DevConnect-Signature</code> header, so your endpoint
                can check it came from DevConnect.
              </DialogDescription>
            </DialogHeader>
            <SecretReveal label="Signing secret" secret={secret} />
            <DialogFooter>
              <Button onClick={() => close(false)}>Done</Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={submit} className="space-y-6">
            <DialogHeader>
              <DialogTitle>Add webhook</DialogTitle>
              <DialogDescription>
                DevConnect sends a POST to this URL when your articles or snippets change.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
              <Label htmlFor="webhook-url">Endpoint URL</Label>
              <Input
                id="webhook-url"
                type="url"
                inputMode="url"
                value={url}
                placeholder="https://example.com/hooks/devconnect"
                onChange={(event) => setUrl(event.target.value)}
                className="font-mono"
                autoFocus
              />
              <p className="text-xs text-muted-foreground">Must be a public https address.</p>
            </div>

            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">Send me</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {WEBHOOK_EVENT_GROUPS.map((group) => (
                  <div key={group.label} className="space-y-2.5 rounded-lg border p-3">
                    <p className="text-sm font-medium">{group.label}</p>
                    {group.events.map((item) => (
                      <label key={item.value} className="flex items-center gap-2.5 text-sm">
                        <Checkbox
                          checked={events.includes(item.value)}
                          onCheckedChange={(checked) => toggleEvent(item.value, checked === true)}
                        />
                        {item.label}
                      </label>
                    ))}
                  </div>
                ))}
              </div>
            </fieldset>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => close(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!canSubmit}>
                {isPending ? 'Adding...' : 'Add webhook'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CreateWebhookDialog;
