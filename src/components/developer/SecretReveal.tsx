import { useState } from 'react';
import { Check, Copy, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

type SecretRevealProps = {
  label: string;
  secret: string;
};

/** A secret the server shows only once, with a copy button and a warning to save it now. */
const SecretReveal = ({ label, secret }: SecretRevealProps) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex items-center gap-2 rounded-lg border bg-code-bg p-2 pl-3 text-code-foreground">
        <code
          className="min-w-0 flex-1 break-all font-mono text-sm text-code-foreground"
          data-testid="secret-value"
        >
          {secret}
        </code>
        <Button type="button" size="sm" variant="outline" onClick={copy}>
          {copied ? <Check /> : <Copy />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-priority-high" />
        Copy it now. You won&apos;t be able to see it again.
      </p>
    </div>
  );
};

export default SecretReveal;
