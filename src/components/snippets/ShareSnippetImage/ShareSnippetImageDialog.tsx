import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Copy, Download } from 'lucide-react';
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
import { useHighlightedCode } from '@/hooks/useHighlightedCode';
import {
  DEFAULT_SNIPPET_IMAGE_OPTIONS,
  SNIPPET_IMAGE_BACKGROUNDS,
  SNIPPET_IMAGE_FONTS,
  drawSnippetImage,
  readSnippetImagePalette,
  snippetImageFileName
} from '@/lib/snippetImage';
import type {
  SnippetImageBackground,
  SnippetImageOptions,
  SnippetImagePadding,
  SnippetImageTheme
} from '@/lib/snippetImage.types';
import { toSnippetLanguage } from '@/lib/snippetLanguages';
import { cn } from '@/lib/utils';

type ShareSnippetImageDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  code: string;
  language?: string | null;
};

const THEMES: { value: SnippetImageTheme; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' }
];

const PADDINGS: { value: SnippetImagePadding; label: string }[] = [
  { value: 'sm', label: 'S' },
  { value: 'md', label: 'M' },
  { value: 'lg', label: 'L' }
];

const BACKGROUNDS = Object.entries(SNIPPET_IMAGE_BACKGROUNDS) as [
  SnippetImageBackground,
  (typeof SNIPPET_IMAGE_BACKGROUNDS)[SnippetImageBackground]
][];

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-xs font-medium text-muted-foreground">{label}</span>
    <div className="flex flex-wrap items-center gap-1">{children}</div>
  </div>
);

const Choice = ({
  selected,
  onClick,
  children,
  label
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  label?: string;
}) => (
  <Button
    type="button"
    size="sm"
    variant={selected ? 'secondary' : 'ghost'}
    aria-pressed={selected}
    aria-label={label}
    onClick={onClick}
    className={cn(selected && 'ring-1 ring-ring')}
  >
    {children}
  </Button>
);

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('empty'))), 'image/png')
  );

/**
 * Turns a snippet into a PNG with a theme and backdrop, like Carbon or ray.so.
 * The preview is the export canvas itself, so what you see is what downloads.
 */
const ShareSnippetImageDialog = ({
  open,
  onOpenChange,
  title,
  code,
  language
}: ShareSnippetImageDialogProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [options, setOptions] = useState<SnippetImageOptions>(DEFAULT_SNIPPET_IMAGE_OPTIONS);
  const [fontsReady, setFontsReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const tokens = useHighlightedCode(code, toSnippetLanguage(language));
  const canCopy = typeof ClipboardItem !== 'undefined' && Boolean(navigator.clipboard?.write);

  const set = <K extends keyof SnippetImageOptions>(key: K, value: SnippetImageOptions[K]) =>
    setOptions((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    // Canvas text only uses web fonts that are already loaded.
    Promise.all([
      document.fonts.load(`400 14px ${SNIPPET_IMAGE_FONTS.mono}`),
      document.fonts.load(`600 14px ${SNIPPET_IMAGE_FONTS.mono}`),
      document.fonts.load(`500 13px ${SNIPPET_IMAGE_FONTS.sans}`)
    ])
      .catch(() => undefined)
      .then(() => {
        if (!cancelled) setFontsReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!open || !canvas || !fontsReady) return;
    drawSnippetImage(canvas, {
      title,
      lines: code.split('\n'),
      tokens,
      palette: readSnippetImagePalette(options.theme),
      options,
      fonts: SNIPPET_IMAGE_FONTS
    });
  }, [open, fontsReady, title, code, tokens, options]);

  const download = async () => {
    if (!canvasRef.current) return;
    try {
      const url = URL.createObjectURL(await toBlob(canvasRef.current));
      const link = document.createElement('a');
      link.href = url;
      link.download = snippetImageFileName(title);
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error("Couldn't create the image. Try again.");
    }
  };

  const copy = async () => {
    if (!canvasRef.current) return;
    try {
      // Safari needs the ClipboardItem created synchronously, with a promise inside.
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': toBlob(canvasRef.current) })
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Couldn't copy the image. Download it instead.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Share as image</DialogTitle>
          <DialogDescription>
            Pick a look, then download a PNG or copy it to paste anywhere.
          </DialogDescription>
        </DialogHeader>

        <div
          className={cn(
            'flex max-h-[55vh] items-center justify-center overflow-auto rounded-lg border p-3',
            options.background === 'none'
              ? 'bg-[repeating-conic-gradient(var(--muted)_0_25%,transparent_0_50%)] bg-[length:16px_16px]'
              : 'bg-muted/40'
          )}
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`Preview of ${title} as an image`}
            className="h-auto max-w-full"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label="Theme">
            {THEMES.map((theme) => (
              <Choice
                key={theme.value}
                selected={options.theme === theme.value}
                onClick={() => set('theme', theme.value)}
              >
                {theme.label}
              </Choice>
            ))}
          </Field>
          <Field label="Background">
            {BACKGROUNDS.map(([value, background]) => (
              <button
                key={value}
                type="button"
                aria-pressed={options.background === value}
                aria-label={background.label}
                title={background.label}
                onClick={() => set('background', value)}
                className={cn(
                  'size-7 rounded-md border outline-offset-2 transition-shadow',
                  options.background === value && 'outline-2 outline-ring',
                  value === 'none' &&
                    'bg-[repeating-conic-gradient(var(--muted)_0_25%,var(--background)_0_50%)] bg-[length:8px_8px]'
                )}
                style={
                  background.stops.length
                    ? { backgroundImage: `linear-gradient(135deg, ${background.stops.join(', ')})` }
                    : undefined
                }
              />
            ))}
          </Field>
          <Field label="Padding">
            {PADDINGS.map((padding) => (
              <Choice
                key={padding.value}
                selected={options.padding === padding.value}
                onClick={() => set('padding', padding.value)}
              >
                {padding.label}
              </Choice>
            ))}
          </Field>
          <Field label="Show">
            <Choice
              selected={options.lineNumbers}
              onClick={() => set('lineNumbers', !options.lineNumbers)}
            >
              Line numbers
            </Choice>
            <Choice
              selected={options.windowControls}
              onClick={() => set('windowControls', !options.windowControls)}
            >
              Window dots
            </Choice>
          </Field>
        </div>

        <DialogFooter>
          {canCopy && (
            <Button variant="outline" onClick={copy} disabled={!fontsReady}>
              {copied ? <Check /> : <Copy />}
              {copied ? 'Copied' : 'Copy image'}
            </Button>
          )}
          <Button onClick={download} disabled={!fontsReady}>
            <Download /> Download PNG
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ShareSnippetImageDialog;
