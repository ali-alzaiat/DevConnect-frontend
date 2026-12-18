import { SidebarProvider } from '../ui/sidebar';
import LayoutContent from './LayoutContent';
import { useChatSocket } from '@/hooks/api/useChatSocket';

const Layout = () => {
  // One chat connection for the whole signed-in app, so messages and
  // presence stay current on every page
  useChatSocket();

  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};

export default Layout;
