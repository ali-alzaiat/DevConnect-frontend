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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import type { CreateApiTokenDtoScopesItem } from '@/api/model';
import { useCreateApiToken } from '@/hooks/api/useApiTokens';
import { getErrorMessage } from '@/lib/utils';
import SecretReveal from '../SecretReveal';
import { EXPIRY_OPTIONS, SCOPE_GROUPS } from '../constants';

type CreateApiTokenDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const DEFAULT_SCOPES: CreateApiTokenDtoScopesItem[] = ['articles:read', 'snippets:read'];

/** Two steps: choose name, scopes and expiry; then show the new token once. */
const CreateApiTokenDialog = ({ open, onOpenChange }: CreateApiTokenDialogProps) => {
  const [name, setName] = useState('');
  const [scopes, setScopes] = useState<CreateApiTokenDtoScopesItem[]>(DEFAULT_SCOPES);
  const [expiry, setExpiry] = useState<string>('90');
  const [token, setToken] = useState<string | null>(null);
  const { mutateAsync: createToken, isPending } = useCreateApiToken();

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      // Forget the token as soon as the dialog closes
      setToken(null);
      setName('');
      setScopes(DEFAULT_SCOPES);
      setExpiry('90');
    }
  };

  const toggleScope = (scope: CreateApiTokenDtoScopesItem, checked: boolean) =>
    setScopes((current) =>
      checked ? [...current, scope] : current.filter((value) => value !== scope)
    );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const created = await createToken({
        data: {
          name: name.trim(),
          scopes,
          expiresInDays: expiry === 'never' ? undefined : Number(expiry)
        }
      });
      setToken(created.token);
    } catch (error) {
      toast.error(getErrorMessage(error as Error));
    }
  };

  const canSubmit = name.trim().length > 0 && scopes.length > 0 && !isPending;

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-lg">
        {token ? (
          <>
            <DialogHeader>
              <DialogTitle>Your new token</DialogTitle>
              <DialogDescription>
                Use it as a bearer token: <code className="font-mono">Authorization: Bearer …</code>
              </DialogDescription>
            </DialogHeader>
            <SecretReveal label={name.trim()} secret={token} />
            <DialogFooter>
              <Button onClick={() => close(false)}>Done</Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={submit} className="space-y-6">
            <DialogHeader>
              <DialogTitle>New API token</DialogTitle>
              <DialogDescription>
                A token acts as you, limited to what you tick below.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
              <Label htmlFor="token-name">Name</Label>
              <Input
                id="token-name"
                value={name}
                maxLength={100}
                placeholder="What will use it? e.g. Claude, CI, my laptop"
                onChange={(event) => setName(event.target.value)}
                autoFocus
              />
            </div>

            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">Access</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {SCOPE_GROUPS.map((group) => (
                  <div key={group.label} className="space-y-2.5 rounded-lg border p-3">
                    <p className="text-sm font-medium">{group.label}</p>
                    {group.scopes.map((scope) => (
                      <label key={scope.value} className="flex items-start gap-2.5 text-sm">
                        <Checkbox
                          className="mt-0.5"
                          checked={scopes.includes(scope.value)}
                          onCheckedChange={(checked) => toggleScope(scope.value, checked === true)}
                        />
                        <span>
                          <span className="block">{scope.label}</span>
                          <span className="block text-xs text-muted-foreground">{scope.hint}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                ))}
              </div>
            </fieldset>

            <div className="space-y-2">
              <Label htmlFor="token-expiry">Expires after</Label>
              <Select value={expiry} onValueChange={setExpiry}>
                <SelectTrigger id="token-expiry" className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXPIRY_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => close(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!canSubmit}>
                {isPending ? 'Creating...' : 'Create token'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CreateApiTokenDialog;
