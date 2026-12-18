import { Braces, KanbanSquare, MessagesSquare, NotebookPen } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ContentKind = 'project' | 'article' | 'snippet' | 'chat';

const kinds = {
  project: { icon: KanbanSquare, className: 'text-project bg-project/10', label: 'Project' },
  article: { icon: NotebookPen, className: 'text-article bg-article/10', label: 'Article' },
  snippet: { icon: Braces, className: 'text-snippet bg-snippet/10', label: 'Snippet' },
  chat: { icon: MessagesSquare, className: 'text-primary bg-primary/10', label: 'Chat' }
} as const;

type KindIconProps = {
  kind: ContentKind;
  className?: string;
  size?: 'sm' | 'md';
};

/**
 * The small colored glyph that tells projects, articles and snippets apart
 * wherever they appear together.
 */
const KindIcon = ({ kind, className, size = 'md' }: KindIconProps) => {
  const { icon: Icon, className: tone, label } = kinds[kind];
  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-md',
        size === 'sm' ? 'size-6 [&_svg]:size-3.5' : 'size-8 [&_svg]:size-4',
        tone,
        className
      )}
    >
      <Icon aria-hidden="true" />
    </span>
  );
};

export default KindIcon;
