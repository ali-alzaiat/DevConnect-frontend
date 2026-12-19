import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { tagPath } from '@/lib/tags';
import { cn } from '@/lib/utils';

type TagLinkProps = {
  tag: string;
  className?: string;
};

/**
 * A tag chip that opens the tag page. `relative z-10` keeps it clickable on
 * cards whose title link stretches over the whole card.
 */
const TagLink = ({ tag, className }: TagLinkProps) => (
  <Badge variant="secondary" asChild className={cn('relative z-10 font-normal', className)}>
    <Link to={tagPath(tag)} className="hover:bg-secondary/70 hover:text-foreground">
      #{tag}
    </Link>
  </Badge>
);

export default TagLink;
