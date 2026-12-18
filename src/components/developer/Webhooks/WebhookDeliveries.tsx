import { useListWebhookDeliveries } from '@/api/generated/webhooks/webhooks';
import { Skeleton } from '@/components/ui/skeleton';
import { timeAgo } from '@/lib/time-ago';
import { cn } from '@/lib/utils';

/** The latest delivery attempts for one webhook, newest first. */
const WebhookDeliveries = ({ webhookId }: { webhookId: number }) => {
  const { data: deliveries, isLoading } = useListWebhookDeliveries(webhookId);

  if (isLoading) return <Skeleton className="h-16 w-full" />;
  if (!deliveries || deliveries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nothing sent yet. Use &quot;Send test&quot; to try it.
      </p>
    );
  }

  return (
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Recent deliveries</caption>
      <thead className="text-xs text-muted-foreground">
        <tr>
          <th className="pb-2 font-medium">Event</th>
          <th className="pb-2 font-medium">Result</th>
          <th className="hidden pb-2 font-medium sm:table-cell">Try</th>
          <th className="pb-2 text-right font-medium">When</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {deliveries.map((delivery) => (
          <tr key={delivery.id}>
            <td className="py-2 pr-3 font-mono text-xs">{delivery.event}</td>
            <td className="py-2 pr-3">
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-2 shrink-0 rounded-full',
                    delivery.success ? 'bg-online' : 'bg-destructive'
                  )}
                />
                <span className="truncate" title={delivery.error ?? undefined}>
                  {delivery.success
                    ? `${delivery.statusCode} OK · ${delivery.durationMs} ms`
                    : (delivery.error ?? 'Failed')}
                </span>
              </span>
            </td>
            <td className="hidden py-2 pr-3 text-muted-foreground sm:table-cell">
              {delivery.attempt}
            </td>
            <td className="py-2 text-right whitespace-nowrap text-muted-foreground">
              {timeAgo(delivery.createdAt)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default WebhookDeliveries;
