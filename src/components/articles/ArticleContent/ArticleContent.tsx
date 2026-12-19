import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import SnippetEmbed from '@/components/snippets/SnippetEmbed/SnippetEmbed';
import { parseSnippetEmbed } from '@/lib/snippetEmbed';
import { cn } from '@/lib/utils';

type ArticleContentProps = {
  markdown: string;
  className?: string;
};

/**
 * A paragraph that holds nothing but `{% snippet 123 %}` becomes the embedded
 * snippet. Tags inside code blocks or mid-sentence stay as written, so authors
 * can still show the syntax itself.
 */
const components: Components = {
  p: ({ node, children, ...props }) => {
    const only = node?.children.length === 1 ? node.children[0] : null;
    const snippetId = only?.type === 'text' ? parseSnippetEmbed(only.value) : null;
    if (snippetId) return <SnippetEmbed snippetId={snippetId} />;
    return <p {...props}>{children}</p>;
  }
};

/** Renders an article's Markdown, with GitHub-flavored extras and snippet embeds. */
const ArticleContent = ({ markdown, className }: ArticleContentProps) => (
  <div className={cn('prose-dc', className)}>
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {markdown}
    </ReactMarkdown>
  </div>
);

export default ArticleContent;
