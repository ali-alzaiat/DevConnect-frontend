import { useEffect } from 'react';
import { PUBLIC_PAGE_ID } from '@/seo/constants';

const serverPage = () =>
  typeof document === 'undefined' ? null : document.getElementById(PUBLIC_PAGE_ID);

/**
 * Public pages arrive from the server as ready HTML (see src/seo). Signed-out
 * visitors keep reading that HTML; once the app knows the visitor is signed
 * in, the HTML is removed and the full app takes over.
 *
 * Returns true while the server-rendered page should stay on screen.
 */
export function useServerRenderedPage(signedIn: boolean): boolean {
  useEffect(() => {
    if (signedIn) serverPage()?.remove();
  }, [signedIn]);

  return !signedIn && serverPage() != null;
}
