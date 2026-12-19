import { renderHook } from '@testing-library/react';
import { useServerRenderedPage } from './useServerRenderedPage';
import { PUBLIC_PAGE_ID } from '@/seo/constants';

describe('useServerRenderedPage', () => {
  beforeEach(() => {
    document.body.innerHTML = `<div id="${PUBLIC_PAGE_ID}">Article</div><div id="root"></div>`;
  });

  it('keeps the server page for signed-out visitors', () => {
    const { result } = renderHook(() => useServerRenderedPage(false));
    expect(result.current).toBe(true);
    expect(document.getElementById(PUBLIC_PAGE_ID)).not.toBeNull();
  });

  it('removes the server page once the visitor is signed in', () => {
    const { result, rerender } = renderHook(({ signedIn }) => useServerRenderedPage(signedIn), {
      initialProps: { signedIn: false }
    });
    rerender({ signedIn: true });
    expect(result.current).toBe(false);
    expect(document.getElementById(PUBLIC_PAGE_ID)).toBeNull();

    // Signing out later shows the app's own screens, not a blank page
    rerender({ signedIn: false });
    expect(result.current).toBe(false);
  });

  it('does nothing on normal app pages', () => {
    document.body.innerHTML = '<div id="root"></div>';
    const { result } = renderHook(() => useServerRenderedPage(false));
    expect(result.current).toBe(false);
  });
});
