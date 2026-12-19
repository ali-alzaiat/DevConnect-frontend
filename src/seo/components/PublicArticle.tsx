import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { PublicArticleDto } from '@/api/model';
import { readingMinutes } from '@/lib/utils';
import Byline from './Byline';

const PublicArticle = ({ article }: { article: PublicArticleDto }) => (
  <article>
    <header className="mb-10 border-b pb-8">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{article.title}</h1>
      {article.description && (
        <p className="mt-3 text-lg text-muted-foreground">{article.description}</p>
      )}
      <div className="mt-5">
        <Byline
          person={article.author}
          date={article.updatedAt}
          extra={`${readingMinutes(article.content)} min read`}
        />
      </div>
    </header>
    <div className="prose-dc">
      {/* Raw HTML in Markdown is not rendered, so authors can't inject markup */}
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
    </div>
  </article>
);

export default PublicArticle;
