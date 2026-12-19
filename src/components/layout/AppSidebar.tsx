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
              className="relative h-9 data-[active=true]:bg-sidebar-primary data-[active=true]:font-semibold data-[active=true]:text-sidebar-primary-foreground data-[active=true]:shadow-xs data-[active=true]:hover:bg-sidebar-primary/90 data-[active=true]:hover:text-sidebar-primary-foreground"
            >
              <Link to={item.path} aria-current={active ? 'page' : undefined}>
                <item.icon />
                <span>{item.name}</span>
                {badge > 0 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute top-1 right-1 hidden size-2 rounded-full ring-2 group-data-[collapsible=icon]:block',
                      active
                        ? 'bg-sidebar-primary-foreground ring-sidebar-primary'
                        : 'bg-marker ring-sidebar'
                    )}
                  />
                )}
              </Link>
            </SidebarMenuButton>
            {badge > 0 && (
              <SidebarMenuBadge
                aria-label={`${badge} unread messages`}
                className={cn(
                  'top-2 rounded-full px-1.5 text-[11px] font-semibold',
                  active
                    ? 'bg-sidebar-primary-foreground text-sidebar-primary peer-hover/menu-button:text-sidebar-primary'
                    : 'bg-marker text-marker-foreground peer-hover/menu-button:text-marker-foreground'
                )}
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
