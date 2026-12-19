import { Link } from 'react-router';
import { Button } from '../ui/button';
import Page from './Page';

/** Shown for any address the app doesn't know. */
const NotFound = () => (
  <Page width="reading" className="flex flex-1 flex-col justify-center">
    <p className="font-mono text-sm text-muted-foreground">404</p>
    <h1 className="title-display mt-3 text-5xl">This page doesn't exist</h1>
    <p className="mt-4 max-w-[50ch] text-muted-foreground">
      The link may be old, or the thing it pointed to was deleted.
    </p>
    <div className="mt-8 flex gap-2">
      <Button asChild>
        <Link to="/home">Go home</Link>
      </Button>
      <Button asChild variant="outline">
        <Link to="/explore">Search DevConnect</Link>
      </Button>
    </div>
  </Page>
);

export default NotFound;
