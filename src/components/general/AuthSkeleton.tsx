import { Skeleton } from '@/components/ui/skeleton';
import Logo from './Logo';

/** Placeholder for the sign-in pages while their code loads, laid out like AuthLayout. */
const AuthSkeleton = () => (
  <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
    <div className="flex flex-col px-6 py-8 sm:px-12">
      <Logo />
      <div
        role="status"
        aria-busy="true"
        aria-live="polite"
        className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 py-12"
      >
        <span className="sr-only">Loading page</span>
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="mt-6 h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="mt-2 h-9 w-full" />
      </div>
    </div>
    <div aria-hidden="true" className="hidden border-l bg-canvas lg:block" />
  </div>
);

export default AuthSkeleton;
