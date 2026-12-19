import type { ReactNode } from 'react';
import Logo from '@/components/general/Logo';

type PublicShellProps = {
  children: ReactNode;
  /** Where to come back to after signing in */
  path: string;
};

const linkBase =
  'inline-flex h-8 items-center rounded-md px-3 text-sm font-medium transition-colors';

/**
 * The frame around a server-rendered public page. Plain links only: the page
 * is static HTML, so nothing here needs JavaScript to work.
 */
const PublicShell = ({ children, path }: PublicShellProps) => {
  const next = encodeURIComponent(path);
  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="border-b bg-background/90">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-5">
          <a href="/" aria-label="DevConnect home">
            <Logo />
          </a>
          <nav className="flex items-center gap-1.5">
            <a href={`/login?redirectTo=${next}`} className={`${linkBase} hover:bg-accent`}>
              Sign in
            </a>
            <a
              href="/register"
              className={`${linkBase} bg-primary text-primary-foreground hover:bg-primary/90`}
            >
              Join DevConnect
            </a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10">{children}</main>
      <footer className="border-t">
        <p className="mx-auto max-w-3xl px-5 py-6 text-sm text-muted-foreground">
          Shared on DevConnect, where developers write articles, plan projects and keep code
          snippets.{' '}
          <a
            href="/register"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Join for free
          </a>
          .
        </p>
      </footer>
    </div>
  );
};

export default PublicShell;
