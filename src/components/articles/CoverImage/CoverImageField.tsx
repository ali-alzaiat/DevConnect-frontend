import { useEffect, useId, useRef, useState } from 'react';
import { ImagePlus, RefreshCw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { apiFileUrl, COVER_IMAGE_TYPES, coverFileError } from '@/lib/coverImage';
import type { CoverChange } from '@/hooks/api/useArticleCover';
import { cn } from '@/lib/utils';

type CoverImageFieldProps = {
  /** The cover the article has now, as returned by the API */
  currentUrl?: string;
  /** The pending change: a picked file, null to remove, undefined to keep */
  value: CoverChange;
  onChange: (change: CoverChange) => void;
  disabled?: boolean;
};

/** Data URL of a picked file, read in the background so it can be shown before upload */
const useFilePreview = (file: File | null | undefined) => {
  const [preview, setPreview] = useState<{ file: File; url: string }>();
  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview({ file, url: String(reader.result) });
    reader.readAsDataURL(file);
    return () => reader.abort();
  }, [file]);
  // A preview of an earlier file is never shown for the current one
  return file && preview?.file === file ? preview.url : undefined;
};

/**
 * Picks an article's cover image. Nothing is uploaded here: the dialog
 * saves the change together with the rest of the article.
 */
const CoverImageField = ({ currentUrl, value, onChange, disabled }: CoverImageFieldProps) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const preview = useFilePreview(value);
  const shown = value ? preview : value === null ? undefined : currentUrl && apiFileUrl(currentUrl);

  const pick = (file: File | undefined) => {
    if (!file) return;
    const problem = coverFileError(file);
    setError(problem);
    if (!problem) onChange(file);
  };

  const openPicker = () => inputRef.current?.click();

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={COVER_IMAGE_TYPES.join(',')}
        className="sr-only"
        disabled={disabled}
        aria-label="Cover image"
        onChange={(event) => {
          pick(event.target.files?.[0]);
          // Lets the same file be picked again after removing it
          event.target.value = '';
        }}
      />
      {shown ? (
        <div className="relative max-w-md overflow-hidden rounded-lg border bg-muted">
          <img src={shown} alt="Cover preview" className="aspect-[2/1] w-full object-cover" />
          <div className="absolute right-2 bottom-2 flex gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={openPicker}
              disabled={disabled}
            >
              <RefreshCw /> Replace
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => {
                setError(null);
                onChange(currentUrl ? null : undefined);
              }}
              disabled={disabled}
            >
              <X /> Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            pick(event.dataTransfer.files[0]);
          }}
          className={cn(
            'flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-6 text-sm text-muted-foreground transition-colors',
            'hover:border-primary/60 hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
            'disabled:pointer-events-none disabled:opacity-50'
          )}
        >
          <ImagePlus className="size-5" aria-hidden="true" />
          <span className="font-medium text-foreground">Add a cover image</span>
          <span className="text-xs">
            PNG, JPEG or WebP, up to 5 MB. Wide images (2:1) fit best.
          </span>
        </button>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

export default CoverImageField;
