import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

export function CustomSpinner({ fullPage = false }: { fullPage?: boolean }) {
  return (
    <div
      className={cn(
        'flex w-full items-center justify-center text-muted-foreground',
        fullPage ? 'h-screen' : 'py-16'
      )}
    >
      <Spinner className="size-5" />
    </div>
  );
}
