import { cn } from '@/lib/utils';

type LogoProps = {
  className?: string;
  /** Show only the mark, for the collapsed sidebar. */
  markOnly?: boolean;
};

/** The DevConnect mark: two code brackets joined by a highlighted node. */
export const LogoMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-7 shrink-0', className)}>
    <rect width="32" height="32" rx="8" className="fill-primary" />
    <path
      d="M11.5 10 6.5 16l5 6M20.5 10l5 6-5 6"
      fill="none"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="stroke-primary-foreground"
    />
    <rect x="13.25" y="13.25" width="5.5" height="5.5" rx="1.4" className="fill-marker" />
  </svg>
);

const Logo = ({ className, markOnly = false }: LogoProps) => (
  <span className={cn('flex items-center gap-2.5', className)}>
    <LogoMark />
    {!markOnly && (
      <span className="text-[1.05rem] font-semibold tracking-[-0.01em] [font-stretch:88%]">
        DevConnect
      </span>
    )}
  </span>
);

export default Logo;
