import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { SidebarInset } from '../ui/sidebar';
import AppSidebar from './AppSidebar';
import TopBar from './TopBar';
import CommandMenu from './CommandMenu';
import PageSkeleton from '../general/PageSkeleton';
import { useCheckLoginStatus } from '@/api/generated/auth/auth';
import { skeletonVariantFor } from '@/lib/pageSkeleton';

const LayoutContent = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const { pathname } = useLocation();
  const { isLoading: isCheckingLogin } = useCheckLoginStatus();
  const skeleton = <PageSkeleton variant={skeletonVariantFor(pathname)} />;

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
        {/* Each page scrolls inside the sheet; a new page starts at the top. The
            boundary sits inside the keyed div so every route change shows the
            skeleton at once instead of holding the previous page. */}
        <div key={pathname} className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {isCheckingLogin ? (
            skeleton
          ) : (
            <Suspense fallback={skeleton}>
              <Outlet />
            </Suspense>
          )}
        </div>
      </SidebarInset>
      <CommandMenu open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
};

export default LayoutContent;
