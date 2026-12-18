import { useState } from 'react';
import { KeyRound, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useListApiTokens } from '@/api/generated/api-tokens/api-tokens';
import type { ApiTokenResponseDto } from '@/api/model';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import ConfirmDialog from '@/components/general/ConfirmDialog';
import EmptyContent from '@/components/general/EmptyContent';
import { useRevokeApiToken } from '@/hooks/api/useApiTokens';
import { timeAgo } from '@/lib/time-ago';
import CreateApiTokenDialog from './CreateApiTokenDialog';
import SectionHeader from '../SectionHeader';

const isExpired = (token: ApiTokenResponseDto) =>
  token.expiresAt != null && new Date(token.expiresAt).getTime() <= Date.now();

const TokenRow = ({ token, onRevoke }: { token: ApiTokenResponseDto; onRevoke: () => void }) => {
  const expired = isExpired(token);
  return (
    <li className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 p-4">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{token.name}</span>
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
            {token.prefix}…
          </code>
          {expired && <Badge variant="destructive">Expired</Badge>}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {token.scopes.map((scope) => (
            <Badge key={scope} variant="outline" className="font-mono font-normal">
              {scope}
            </Badge>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Created {timeAgo(token.createdAt)}
          {' · '}
          {token.lastUsedAt ? `Last used ${timeAgo(token.lastUsedAt)}` : 'Never used'}
          {' · '}
          {token.expiresAt
            ? `${expired ? 'Expired' : 'Expires'} ${timeAgo(token.expiresAt)}`
            : 'No expiry'}
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={onRevoke}>
        Revoke
      </Button>
    </li>
  );
};

/** Personal API tokens: list, create (shown once) and revoke. */
const ApiTokensSection = () => {
  const { data: tokens, isLoading, isError } = useListApiTokens();
  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState<ApiTokenResponseDto | null>(null);
  const { mutateAsync: revokeToken, isPending: isRevoking } = useRevokeApiToken();

  const confirmRevoke = async () => {
    if (!revoking) return;
    try {
      await revokeToken({ id: revoking.id });
      toast.success(`Revoked "${revoking.name}"`);
    } catch {
      toast.error("Couldn't revoke the token. Try again.");
    } finally {
      setRevoking(null);
    }
  };

  return (
    <section aria-labelledby="dev-tokens" className="space-y-4">
      <SectionHeader
        id="dev-tokens"
        title="API tokens"
        description="Let scripts, CI jobs and AI assistants read and publish your articles and snippets."
        action={
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus /> New token
          </Button>
        }
      />

      {isLoading ? (
        <Skeleton className="h-28 w-full rounded-xl" />
      ) : isError ? (
        <p className="text-sm text-destructive">Couldn&apos;t load your tokens.</p>
      ) : tokens && tokens.length > 0 ? (
        <ul className="divide-y rounded-xl border bg-card">
          {tokens.map((token) => (
            <TokenRow key={token.id} token={token} onRevoke={() => setRevoking(token)} />
          ))}
        </ul>
      ) : (
        <EmptyContent
          icon={<KeyRound />}
          title="No tokens yet"
          description="Create one to call the API or connect an AI assistant."
        />
      )}

      <CreateApiTokenDialog open={creating} onOpenChange={setCreating} />
      <ConfirmDialog
        open={revoking != null}
        title={`Revoke "${revoking?.name ?? ''}"?`}
        description="Anything using this token stops working right away. This can't be undone."
        confirmText="Revoke token"
        isPending={isRevoking}
        onConfirm={confirmRevoke}
        onCancel={() => setRevoking(null)}
      />
    </section>
  );
};

export default ApiTokensSection;
