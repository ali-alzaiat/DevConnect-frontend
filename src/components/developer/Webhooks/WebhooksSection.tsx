import { useState } from 'react';
import { ChevronDown, Plus, Send, Trash2, Webhook } from 'lucide-react';
import { toast } from 'sonner';
import { useListWebhooks } from '@/api/generated/webhooks/webhooks';
import type { WebhookResponseDto } from '@/api/model';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import ConfirmDialog from '@/components/general/ConfirmDialog';
import EmptyContent from '@/components/general/EmptyContent';
import { useDeleteWebhook, useTestWebhook, useUpdateWebhook } from '@/hooks/api/useWebhooks';
import { timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';
import CreateWebhookDialog from './CreateWebhookDialog';
import WebhookDeliveries from './WebhookDeliveries';
import SectionHeader from '../SectionHeader';

const StatusLine = ({ webhook }: { webhook: WebhookResponseDto }) => {
  if (!webhook.active) return <span>Paused</span>;
  if (webhook.lastDeliverySuccess == null || !webhook.lastDeliveryAt) {
    return <span>No deliveries yet</span>;
  }
  return (
    <span className="flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className={cn(
          'size-2 rounded-full',
          webhook.lastDeliverySuccess ? 'bg-online' : 'bg-destructive'
        )}
      />
      Last delivery {webhook.lastDeliverySuccess ? 'succeeded' : 'failed'}{' '}
      {timeAgo(webhook.lastDeliveryAt)}
    </span>
  );
};

const WebhookRow = ({
  webhook,
  onDelete
}: {
  webhook: WebhookResponseDto;
  onDelete: () => void;
}) => {
  const [showDeliveries, setShowDeliveries] = useState(false);
  const { mutate: updateWebhook, isPending: isUpdating } = useUpdateWebhook();
  const { mutateAsync: testWebhook, isPending: isTesting } = useTestWebhook();

  const sendTest = async () => {
    try {
      const result = await testWebhook({ id: webhook.id });
      if (result.success) toast.success(`Test delivered (HTTP ${result.statusCode})`);
      else toast.error(`Test failed: ${result.error ?? 'no answer'}`);
      setShowDeliveries(true);
    } catch {
      toast.error("Couldn't send the test. Try again.");
    }
  };

  return (
    <li className="space-y-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 space-y-2">
          <p className="break-all font-mono text-sm">{webhook.url}</p>
          <div className="flex flex-wrap gap-1.5">
            {webhook.events.map((event) => (
              <Badge key={event} variant="outline" className="font-mono font-normal">
                {event}
              </Badge>
            ))}
          </div>
          <div className="text-xs text-muted-foreground">
            <StatusLine webhook={webhook} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={webhook.active}
            disabled={isUpdating}
            onCheckedChange={(active) =>
              updateWebhook(
                { id: webhook.id, data: { active } },
                { onError: () => toast.error("Couldn't update the webhook.") }
              )
            }
            aria-label={webhook.active ? 'Pause webhook' : 'Resume webhook'}
          />
          {webhook.active ? 'On' : 'Paused'}
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={sendTest} disabled={isTesting}>
          <Send /> {isTesting ? 'Sending...' : 'Send test'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={showDeliveries}
          onClick={() => setShowDeliveries((value) => !value)}
        >
          <ChevronDown className={cn('transition-transform', showDeliveries && 'rotate-180')} />
          Recent deliveries
        </Button>
        <Button variant="ghost" size="sm" className="ml-auto text-destructive" onClick={onDelete}>
          <Trash2 /> Delete
        </Button>
      </div>
      {showDeliveries && (
        <div className="rounded-lg bg-muted/50 p-3">
          <WebhookDeliveries webhookId={webhook.id} />
        </div>
      )}
    </li>
  );
};

/** Outgoing webhooks: list, add (secret shown once), pause, test, deliveries, delete. */
const WebhooksSection = () => {
  const { data: webhooks, isLoading, isError } = useListWebhooks();
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<WebhookResponseDto | null>(null);
  const { mutateAsync: deleteWebhook, isPending: isDeleting } = useDeleteWebhook();

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteWebhook({ id: deleting.id });
      toast.success('Webhook deleted');
    } catch {
      toast.error("Couldn't delete the webhook. Try again.");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <section aria-labelledby="dev-webhooks" className="space-y-4">
      <SectionHeader
        id="dev-webhooks"
        title="Webhooks"
        description="Get a signed POST request when your articles or snippets are published, updated or deleted."
        action={
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus /> Add webhook
          </Button>
        }
      />

      {isLoading ? (
        <Skeleton className="h-32 w-full rounded-xl" />
      ) : isError ? (
        <p className="text-sm text-destructive">Couldn&apos;t load your webhooks.</p>
      ) : webhooks && webhooks.length > 0 ? (
        <ul className="divide-y rounded-xl border bg-card">
          {webhooks.map((webhook) => (
            <WebhookRow key={webhook.id} webhook={webhook} onDelete={() => setDeleting(webhook)} />
          ))}
        </ul>
      ) : (
        <EmptyContent
          icon={<Webhook />}
          title="No webhooks yet"
          description="Add one to post new articles to Slack, rebuild a blog, or sync to another tool."
        />
      )}

      <CreateWebhookDialog open={creating} onOpenChange={setCreating} />
      <ConfirmDialog
        open={deleting != null}
        title="Delete this webhook?"
        description="DevConnect stops sending events to this URL. Its delivery history is deleted too."
        confirmText="Delete webhook"
        isPending={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </section>
  );
};

export default WebhooksSection;
