import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type CodeBlockProps = {
  code: string;
  language?: string | null;
  /** Show only the first lines, for previews in lists. */
  maxLines?: number;
  /** A title shown in the bar above the code, such as the snippet's name. */
  title?: string;
  showCopy?: boolean;
  showLineNumbers?: boolean;
  /** Keep room for this many lines, so previews in a grid line up. */
  reserveLines?: number;
  className?: string;
};

/** Code with line numbers in the mono face, with an optional copy button. */
const CodeBlock = ({
  code,
  language,
  maxLines,
  title,
  showCopy = true,
  showLineNumbers = true,
  reserveLines,
  className
}: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);
  const allLines = code.split('\n');
  const lines = maxLines ? allLines.slice(0, maxLines) : allLines;
  const hidden = allLines.length - lines.length;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const hasBar = Boolean(title || language || showCopy);

  return (
    <div
      className={cn('overflow-hidden rounded-lg border bg-code-bg text-code-foreground', className)}
    >
      {hasBar && (
        <div className="flex h-10 items-center gap-3 border-b px-3 text-xs text-muted-foreground">
          {title && <span className="truncate font-medium text-foreground">{title}</span>}
          {language && (
            <span className="rounded border bg-background px-1.5 py-0.5 font-mono text-[11px]">
              {language}
            </span>
          )}
          {showCopy && (
            <Button
              variant="ghost"
              size="xs"
              className="ml-auto text-muted-foreground"
              onClick={copy}
              aria-label={copied ? 'Copied' : 'Copy code'}
            >
              {copied ? <Check /> : <Copy />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          )}
        </div>
      )}
      <pre
        className="overflow-x-auto py-3 text-[13px] leading-6"
        style={reserveLines ? { minHeight: `${reserveLines * 1.5 + 1.5}rem` } : undefined}
      >
        <code className="grid min-w-max">
          {lines.map((line, i) => (
            <span key={i} className="flex">
              {showLineNumbers && (
                <span
                  aria-hidden="true"
                  className="sticky left-0 w-11 shrink-0 select-none bg-code-bg pr-4 text-right text-muted-foreground/60 tabular-nums"
                >
                  {i + 1}
                </span>
              )}
              <span className={cn('pr-6', !showLineNumbers && 'pl-4')}>{line || ' '}</span>
            </span>
          ))}
        </code>
      </pre>
      {hidden > 0 && (
        <p className="border-t px-4 py-1.5 text-xs text-muted-foreground">
          {hidden} more {hidden === 1 ? 'line' : 'lines'}
        </p>
      )}
    </div>
  );
};

export default CodeBlock;
