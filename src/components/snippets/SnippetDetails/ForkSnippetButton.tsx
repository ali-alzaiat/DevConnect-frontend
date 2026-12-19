import { GitFork } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useForkSnippet } from '@/hooks/api/useForkSnippet';

type ForkSnippetButtonProps = {
  snippetId: number;
  forkCount: number;
};

/** Copies the snippet into the user's own private snippet, showing how many forks it has. */
const ForkSnippetButton = ({ snippetId, forkCount }: ForkSnippetButtonProps) => {
  const { fork, isPending } = useForkSnippet(snippetId);
  const forks = `${forkCount} ${forkCount === 1 ? 'fork' : 'forks'}`;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          onClick={fork}
          disabled={isPending}
          aria-label={`Fork this snippet (${forks})`}
        >
          {isPending ? <Spinner /> : <GitFork />} Fork
          <span className="-mr-1 rounded-sm bg-muted px-1.5 text-xs tabular-nums text-muted-foreground">
            {forkCount}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>Make your own private copy to build on</TooltipContent>
    </Tooltip>
  );
};

export default ForkSnippetButton;
