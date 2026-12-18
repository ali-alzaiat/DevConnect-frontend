import { ChevronsUpDown, CodeXml, LogOut, Moon, Settings2, Sun, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '../ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '../ui/sidebar';
import { useSidebar } from '@/contexts/SidebarContext';
import InitialsAvatar from '../general/InitialsAvatar';
import { useCheckLoginStatus } from '@/api/generated/auth/auth';
import { useLogout } from '@/hooks/useLogout';
import { useResolvedTheme } from '@/hooks/useResolvedTheme';

/** The signed-in person at the bottom of the sidebar, with account actions. */
const UserMenu = () => {
  const navigate = useNavigate();
  const { isMobile } = useSidebar();
  const { data: user } = useCheckLoginStatus();
  const { logout } = useLogout();
  const { resolved, toggle } = useResolvedTheme();
  const name = user?.name ?? 'You';

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <InitialsAvatar
                name={name}
                index={user?.id ?? 0}
                className="size-8 rounded-md"
                hideTooltip
              />
              <span className="grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-medium">{name}</span>
                <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
              </span>
              <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
            side={isMobile ? 'bottom' : 'right'}
            align="end"
            sideOffset={6}
          >
            <DropdownMenuLabel className="font-normal">
              <span className="block truncate text-sm font-medium">{name}</span>
              <span className="block truncate text-xs text-muted-foreground">{user?.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => navigate('/profile')}>
                <UserRound /> Profile
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate('/settings')}>
                <Settings2 /> Preferences
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate('/settings/developer')}>
                <CodeXml /> Developer
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={toggle}>
                {resolved === 'dark' ? <Sun /> : <Moon />}
                {resolved === 'dark' ? 'Use light theme' : 'Use dark theme'}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={logout}>
              <LogOut /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

export default UserMenu;
