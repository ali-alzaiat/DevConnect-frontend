import { CalendarClock, FilePen } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ArticleView } from './types';

type ArticleViewTabsProps = {
  value: ArticleView;
  onChange: (view: ArticleView) => void;
  className?: string;
};

/** All / Mine and shared, plus the author's own Drafts and Scheduled articles. */
const ArticleViewTabs = ({ value, onChange, className }: ArticleViewTabsProps) => (
  <Tabs value={value} onValueChange={(next) => onChange(next as ArticleView)} className={className}>
    <TabsList aria-label="Show">
      <TabsTrigger value="all">All</TabsTrigger>
      <TabsTrigger value="mine">Mine and shared</TabsTrigger>
      <TabsTrigger value="drafts">
        <FilePen /> Drafts
      </TabsTrigger>
      <TabsTrigger value="scheduled">
        <CalendarClock /> Scheduled
      </TabsTrigger>
    </TabsList>
  </Tabs>
);

export default ArticleViewTabs;
