import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Search } from 'lucide-react';
import Page from '../general/Page';
import PageHeader from '../general/PageHeader';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useCheckLoginStatus } from '@/api/generated/auth/auth';
import UsersResults from './UsersResults';
import ProjectsResults from './ProjectsResults';
import ArticlesResults from './ArticlesResults';
import SnippetsResults from './SnippetsResults';
import { tabs } from './constants';
import type { ExploreTab } from './types';

const Explore = () => {
  const [params] = useSearchParams();
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const [activeTab, setActiveTab] = useState<ExploreTab>(() => {
    const requested = params.get('tab');
    return tabs.some((tab) => tab.value === requested) ? (requested as ExploreTab) : 'projects';
  });
  const debouncedQuery = useDebouncedValue(query.trim(), 300);
  const { data: user } = useCheckLoginStatus();
  const visibleTabs = tabs.filter((tab) => tab.value !== 'users' || user?.role === 'ADMIN');
  const effectiveTab = visibleTabs.some((t) => t.value === activeTab)
    ? activeTab
    : (visibleTabs[0]?.value ?? 'projects');

  return (
    <Page>
      <PageHeader
        title="Explore"
        description="Find projects, articles and snippets across DevConnect."
        className="pb-6"
      />
      <div className="relative mb-6 max-w-2xl">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          enterKeyHint="search"
          aria-label="Search"
          className="h-12 rounded-lg pl-11 text-base md:text-base"
          placeholder="Search by title, description or tag"
          value={query}
          autoFocus
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <Tabs value={effectiveTab} onValueChange={(value) => setActiveTab(value as ExploreTab)}>
        <TabsList variant="line" className="mb-6 w-full justify-start border-b">
          {visibleTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="flex-none px-3">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="users">
          <UsersResults key={debouncedQuery} query={debouncedQuery} />
        </TabsContent>
        <TabsContent value="projects">
          <ProjectsResults key={debouncedQuery} query={debouncedQuery} />
        </TabsContent>
        <TabsContent value="articles">
          <ArticlesResults key={debouncedQuery} query={debouncedQuery} />
        </TabsContent>
        <TabsContent value="snippets">
          <SnippetsResults key={debouncedQuery} query={debouncedQuery} />
        </TabsContent>
      </Tabs>
    </Page>
  );
};

export default Explore;
