import { useGetAuthProviders } from '@/api/generated/auth/auth';
import { githubSignInUrl } from '@/lib/githubSignIn';
import { Button } from '../ui/button';
import { FieldSeparator } from '../ui/field';
import GithubMark from './GithubMark';

type GithubSignInProps = {
  /** App path to open after signing in. */
  next?: string | null;
};

/**
 * "Continue with GitHub" above the email form. Shown only when the server has
 * a GitHub OAuth app set up. It is a plain link, not a fetch: the browser
 * goes to GitHub and comes back signed in.
 */
const GithubSignIn = ({ next }: GithubSignInProps) => {
  const { data } = useGetAuthProviders({ query: { staleTime: Infinity, retry: false } });
  if (!data?.github) return null;

  return (
    <div className="mb-6 flex flex-col gap-6">
      <Button asChild variant="outline" className="w-full">
        <a href={githubSignInUrl(next)}>
          <GithubMark /> Continue with GitHub
        </a>
      </Button>
      <FieldSeparator>or use your email</FieldSeparator>
    </div>
  );
};

export default GithubSignIn;
