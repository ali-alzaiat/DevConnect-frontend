import { Link, useLocation } from 'react-router';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail
} from '../ui/sidebar';
import Logo from '../general/Logo';
import { useGetUnreadTotal } from '@/api/generated/chats/chats';
import { cn } from '@/lib/utils';
import UserMenu from './UserMenu';
import { peopleNav, workspaceNav, type NavItem } from './constants';

const formatBadge = (count: number) => (count > 99 ? '99+' : String(count));

const AppSidebar = () => {
  const { pathname } = useLocation();
  const section = `/${pathname.split('/')[1] || 'home'}`;
  // Kept current by the chat socket and by marking chats read
  const { data: unread } = useGetUnreadTotal();
  const unreadChats = unread?.total ?? 0;

  const renderItems = (items: NavItem[]) => (
    <SidebarMenu className="gap-0.5">
      {items.map((item) => {
        const active = section === item.path;
        const badge = item.path === '/chats' ? unreadChats : 0;
        return (
          <SidebarMenuItem key={item.path}>
            <SidebarMenuButton
              asChild
              isActive={active}
              tooltip={item.name}
              className="relative h-9 data-[active=true]:bg-transparent data-[active=true]:font-semibold group-data-[collapsible=icon]:data-[active=true]:bg-marker group-data-[collapsible=icon]:data-[active=true]:text-marker-foreground"
            >
              <Link to={item.path} aria-current={active ? 'page' : undefined}>
                <item.icon />
                <span className={cn(active && 'marker-stroke')}>{item.name}</span>
                {badge > 0 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute top-1 right-1 hidden size-2 rounded-full ring-2 group-data-[collapsible=icon]:block',
                      active ? 'bg-marker-foreground ring-marker' : 'bg-marker ring-sidebar'
                    )}
                  />
                )}
              </Link>
            </SidebarMenuButton>
            {badge > 0 && (
              <SidebarMenuBadge
                aria-label={`${badge} unread messages`}
                className="top-2 rounded-full bg-marker px-1.5 text-[11px] font-semibold text-marker-foreground peer-hover/menu-button:text-marker-foreground"
              >
                {formatBadge(badge)}
              </SidebarMenuBadge>
            )}
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="h-14 justify-center px-3 group-data-[collapsible=icon]:px-2">
        <Link
          to="/home"
          aria-label="DevConnect home"
          className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo className="group-data-[collapsible=icon]:[&>span:last-child]:hidden" />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          {renderItems(workspaceNav)}
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>People</SidebarGroupLabel>
          {renderItems(peopleNav)}
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <UserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
};

export default AppSidebar;
