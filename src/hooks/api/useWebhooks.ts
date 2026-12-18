import { useQueryClient } from '@tanstack/react-query';
import {
  getListWebhookDeliveriesQueryKey,
  getListWebhooksQueryKey,
  useCreateWebhook as useGeneratedCreateWebhook,
  useDeleteWebhook as useGeneratedDeleteWebhook,
  useTestWebhook as useGeneratedTestWebhook,
  useUpdateWebhook as useGeneratedUpdateWebhook
} from '@/api/generated/webhooks/webhooks';

const useRefreshWebhooks = () => {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({ queryKey: getListWebhooksQueryKey() });
};

/** Creates a webhook and refreshes the list. */
export const useCreateWebhook = () => {
  const refresh = useRefreshWebhooks();
  return useGeneratedCreateWebhook({ mutation: { onSuccess: refresh } });
};

/** Changes a webhook (URL, events, paused) and refreshes the list. */
export const useUpdateWebhook = () => {
  const refresh = useRefreshWebhooks();
  return useGeneratedUpdateWebhook({ mutation: { onSuccess: refresh } });
};

/** Deletes a webhook and refreshes the list. */
export const useDeleteWebhook = () => {
  const refresh = useRefreshWebhooks();
  return useGeneratedDeleteWebhook({ mutation: { onSuccess: refresh } });
};

/** Sends a test "ping" and refreshes the list and that webhook's deliveries. */
export const useTestWebhook = () => {
  const queryClient = useQueryClient();
  const refresh = useRefreshWebhooks();
  return useGeneratedTestWebhook({
    mutation: {
      onSuccess: (_result, { id }) => {
        refresh();
        void queryClient.invalidateQueries({ queryKey: getListWebhookDeliveriesQueryKey(id) });
      }
    }
  });
};
