import { useEffect, useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

const query = '(prefers-color-scheme: dark)';

/**
 * The theme actually on screen ("system" resolved to light or dark), and a
 * toggle that switches to the other one.
 */
export const useResolvedTheme = () => {
  const { theme, setTheme } = useTheme();
  const [systemDark, setSystemDark] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.(query).matches
  );

  useEffect(() => {
    const media = window.matchMedia?.(query);
    if (!media) return;
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolved: 'light' | 'dark' = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;
  const toggle = () => setTheme(resolved === 'dark' ? 'light' : 'dark');
  return { theme, resolved, setTheme, toggle };
};
