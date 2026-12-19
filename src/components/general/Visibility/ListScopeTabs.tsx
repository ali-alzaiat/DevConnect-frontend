import { ListScope } from '@/api/model';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type ListScopeTabsProps = {
  value: ListScope;
  onChange: (scope: ListScope) => void;
  className?: string;
};

/** Switches a list between everything you can see and only your own (and shared) items. */
const ListScopeTabs = ({ value, onChange, className }: ListScopeTabsProps) => (
  <Tabs value={value} onValueChange={(next) => onChange(next as ListScope)} className={className}>
    <TabsList aria-label="Show">
      <TabsTrigger value={ListScope.all}>All</TabsTrigger>
      <TabsTrigger value={ListScope.mine}>Mine and shared</TabsTrigger>
    </TabsList>
  </Tabs>
);

export default ListScopeTabs;
