import type { PublicSnippetDto } from '@/api/model';
import CodeBlock from '@/components/general/CodeBlock';
import Byline from './Byline';

const PublicSnippet = ({ snippet }: { snippet: PublicSnippetDto }) => (
  <article>
    <header className="mb-8">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{snippet.name}</h1>
      {snippet.description && (
        <p className="mt-3 text-lg text-muted-foreground">{snippet.description}</p>
      )}
      <div className="mt-5">
        <Byline person={snippet.creator} date={snippet.updatedAt} />
      </div>
      {snippet.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
          {snippet.tags.map((tag) => (
            <li key={tag} className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs">
              #{tag}
            </li>
          ))}
        </ul>
      )}
    </header>
    <CodeBlock code={snippet.code} title={snippet.name} showCopy={false} />
  </article>
);

export default PublicSnippet;
