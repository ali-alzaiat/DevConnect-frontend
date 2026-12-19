import { useState } from 'react';
import { useParams } from 'react-router';
import { Braces, Hash, NotebookPen } from 'lucide-react';
import { useGetTag } from '@/api/generated/follows/follows';
import { useGetAllArticles } from '@/api/generated/articles/articles';
import { useGetAllSnippets } from '@/api/generated/snippets/snippets';
import Page from '@/components/general/Page';
import PageHeader from '@/components/general/PageHeader';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import FollowButton from '@/components/general/Follow/FollowButton';
import { Pagination } from '@/components/explore/Pagination';
import ArticleRow from '@/components/articles/ArticleRow/ArticleRow';
import SnippetCard from '@/components/snippets/SnippetCard/SnippetCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useFollowTagToggle } from '@/hooks/api/useFollow';
import { normalizeTag } from '@/lib/tags';

const PAGE_SIZE = 12;

const TagArticles = ({ tag }: { tag: string }) => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useGetAllArticles({ tag, page, limit: PAGE_SIZE });
  if (isLoading) return <CustomSpinner />;
  const articles = data?.data ?? [];
  if (isError || articles.length === 0)
    return (
      <EmptyContent
        icon={<NotebookPen />}
        title={isError ? "Articles didn't load" : `No articles tagged #${tag} yet`}
        description={
          isError
            ? 'Check your connection and try again.'
            : 'Add this tag when you write or edit an article.'
        }
      />
    );
  return (
    <>
      <div className="divide-y border-y">
        {articles.map((article) => (
          <ArticleRow key={article.id} article={article} />
        ))}
      </div>
      <Pagination page={page} totalPages={data?.meta.totalPages ?? 1} onPageChange={setPage} />
    </>
  );
};

const TagSnippets = ({ tag }: { tag: string }) => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useGetAllSnippets({ tag, page, limit: PAGE_SIZE });
  if (isLoading) return <CustomSpinner />;
  const snippets = data?.data ?? [];
  if (isError || snippets.length === 0)
    return (
      <EmptyContent
        icon={<Braces />}
        title={isError ? "Snippets didn't load" : `No snippets tagged #${tag} yet`}
        description={
          isError
            ? 'Check your connection and try again.'
            : 'Add this tag when you save or edit a snippet.'
        }
      />
    );
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {snippets.map((snippet) => (
          <SnippetCard key={snippet.id} snippet={snippet} />
        ))}
      </div>
      <Pagination page={page} totalPages={data?.meta.totalPages ?? 1} onPageChange={setPage} />
    </>
  );
};

/** A tag: follow it, and read the articles and snippets that carry it */
const TagPage = () => {
  const { name = '' } = useParams<{ name: string }>();
  const tag = normalizeTag(name);
  const { data, isLoading, isError } = useGetTag(encodeURIComponent(tag));
  const follow = useFollowTagToggle(tag);

  return (
    <Page>
      <PageHeader
        crumbs={[{ label: 'Explore', href: '/explore' }, { label: `#${tag}` }]}
        title={
          <span className="flex items-center gap-1">
            <Hash className="size-[0.8em] text-muted-foreground" aria-hidden="true" />
            {tag}
          </span>
        }
        meta={
          data && (
            <span>
              {data.followerCount} {data.followerCount === 1 ? 'follower' : 'followers'} ·{' '}
              {data.articleCount} {data.articleCount === 1 ? 'article' : 'articles'} ·{' '}
              {data.snippetCount} {data.snippetCount === 1 ? 'snippet' : 'snippets'}
            </span>
          )
        }
        actions={
          data && (
            <FollowButton
              label={`#${tag}`}
              isFollowing={data.isFollowing}
              onToggle={follow.toggle}
              pending={follow.isPending}
            />
          )
        }
      />
      {isLoading ? (
        <CustomSpinner />
      ) : isError ? (
        <EmptyContent
          icon={<Hash />}
          title="This tag didn't load"
          description="Check your connection and reload the page."
        />
      ) : (
        <Tabs defaultValue="articles">
          <TabsList variant="line" aria-label="Content">
            <TabsTrigger value="articles">
              Articles{' '}
              <span className="tabular-nums text-muted-foreground">{data?.articleCount}</span>
            </TabsTrigger>
            <TabsTrigger value="snippets">
              Snippets{' '}
              <span className="tabular-nums text-muted-foreground">{data?.snippetCount}</span>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="articles" className="mt-4">
            <TagArticles tag={tag} />
          </TabsContent>
          <TabsContent value="snippets" className="mt-4">
            <TagSnippets tag={tag} />
          </TabsContent>
        </Tabs>
      )}
    </Page>
  );
};

export default TagPage;
