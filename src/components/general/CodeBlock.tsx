import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useHighlightedCode } from '@/hooks/useHighlightedCode';
import { snippetLanguageLabel, toSnippetLanguage } from '@/lib/snippetLanguages';
import { cn } from '@/lib/utils';

type CodeBlockProps = {
  code: string;
  /** A listed language or a fence name such as "ts". Colors the code when known. */
  language?: string | null;
  /** Show only the first lines, for previews in lists. */
  maxLines?: number;
  /** A title shown in the bar above the code, such as the snippet's name. */
  title?: string;
  showCopy?: boolean;
  /** Name the language in the bar above the code. */
  showLanguage?: boolean;
  showLineNumbers?: boolean;
  /** Keep room for this many lines, so previews in a grid line up. */
  reserveLines?: number;
  className?: string;
};

/** Font style bit flags on Shiki tokens. */
const ITALIC = 1;
const BOLD = 2;
const UNDERLINE = 4;

/**
 * Code with line numbers in the mono face, colored for its language, with an
 * optional copy button. Colors load lazily; the plain code shows until then.
 */
const CodeBlock = ({
  code,
  language,
  maxLines,
  title,
  showCopy = true,
  showLanguage = true,
  showLineNumbers = true,
  reserveLines,
  className
}: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);
  const allLines = code.split('\n');
  const lines = maxLines ? allLines.slice(0, maxLines) : allLines;
  const hidden = allLines.length - lines.length;
  const tokens = useHighlightedCode(lines.join('\n'), toSnippetLanguage(language));
  const languageLabel = showLanguage ? snippetLanguageLabel(language) : null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const hasBar = Boolean(title || languageLabel || showCopy);

  return (
    <div
      className={cn('overflow-hidden rounded-lg border bg-code-bg text-code-foreground', className)}
    >
      {hasBar && (
        <div className="flex h-10 items-center gap-3 border-b px-3 text-xs text-muted-foreground">
          {title && <span className="truncate font-medium text-foreground">{title}</span>}
          {languageLabel && (
            <span className="rounded border bg-background px-1.5 py-0.5 font-mono text-[11px]">
              {languageLabel}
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
              <span className={cn('pr-6', !showLineNumbers && 'pl-4')}>
                {tokens?.[i]?.length
                  ? tokens[i].map((token, j) => (
                      <span
                        key={j}
                        style={{
                          color: token.color,
                          fontStyle:
                            token.fontStyle && token.fontStyle & ITALIC ? 'italic' : undefined,
                          fontWeight: token.fontStyle && token.fontStyle & BOLD ? 600 : undefined,
                          textDecoration:
                            token.fontStyle && token.fontStyle & UNDERLINE ? 'underline' : undefined
                        }}
                      >
                        {token.content}
                      </span>
                    ))
                  : line || ' '}
              </span>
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
