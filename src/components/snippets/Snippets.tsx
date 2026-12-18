import { Braces, Plus } from 'lucide-react';
import PageHeader from '../general/PageHeader';
import Page from '../general/Page';
import { Button } from '../ui/button';
import { useGetAllSnippets } from '@/api/generated/snippets/snippets';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import EmptyContent from '@/components/general/EmptyContent';
import SnippetCreateDialog from './SnippetCreate/SnippetCreateDialog';
import SnippetCard from './SnippetCard/SnippetCard';
import { useCreateParam } from '@/hooks/useCreateParam';
import ListScopeTabs from '@/components/general/Visibility/ListScopeTabs';
import { useListScope } from '@/hooks/useListScope';
import { ListScope } from '@/api/model';

const Snippets = () => {
  const [createOpen, setCreateOpen] = useCreateParam();
  const [scope, setScope] = useListScope();
  const { data, isLoading, isError } = useGetAllSnippets(
    scope === ListScope.mine ? { scope } : undefined
  );
  const snippets = data?.data ?? [];

  const newButton = (
    <Button onClick={() => setCreateOpen(true)}>
      <Plus /> New snippet
    </Button>
  );

  return (
    <Page>
      <PageHeader
        title="Snippets"
        description="Small pieces of code worth keeping: commands, helpers, configs."
        actions={newButton}
      />
      <ListScopeTabs value={scope} onChange={setScope} className="mb-6" />
      {isLoading ? (
        <CustomSpinner />
      ) : isError ? (
        <EmptyContent
          icon={<Braces />}
          title="Snippets didn't load"
          description="Check your connection and reload the page."
        />
      ) : snippets.length === 0 ? (
        <EmptyContent
          icon={<Braces />}
          title="No snippets yet"
          description="Save a command or helper you keep looking up."
          action={newButton}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {snippets.map((snippet) => (
            <SnippetCard key={snippet.id} snippet={snippet} />
          ))}
        </div>
      )}
      <SnippetCreateDialog open={createOpen} onOpenChange={setCreateOpen} />
    </Page>
  );
};

export default Snippets;
