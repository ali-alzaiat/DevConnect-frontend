import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type PageProps = {
  children: ReactNode;
  /** reading: one column for long text; default: lists and grids; full: boards and chat. */
  width?: 'reading' | 'default' | 'full';
  className?: string;
};

const widths = {
  reading: 'max-w-3xl',
  default: 'max-w-6xl',
  full: 'max-w-none'
};

/** The padded column every signed-in page sits in. */
const Page = ({ children, width = 'default', className }: PageProps) => (
  <div className={cn('mx-auto w-full px-5 pt-8 pb-16 sm:px-8 lg:px-12', widths[width], className)}>
    {children}
  </div>
);

export default Page;
