import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { SidebarInset } from '../ui/sidebar';
import AppSidebar from './AppSidebar';
import TopBar from './TopBar';
import CommandMenu from './CommandMenu';

const LayoutContent = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <AppSidebar />
      <SidebarInset className="h-svh overflow-hidden md:h-[calc(100svh-1rem)]">
        <TopBar onOpenSearch={() => setSearchOpen(true)} />
        {/* Each page scrolls inside the sheet; a new page starts at the top */}
        <div key={pathname} className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <Outlet />
        </div>
      </SidebarInset>
      <CommandMenu open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
};

export default LayoutContent;
