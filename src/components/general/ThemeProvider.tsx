import { useEffect, useState } from 'react';
import { Theme, ThemeContext } from '../../contexts/ThemeContext';
import { useThemePreference } from '@/hooks/api/useThemePreference';

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

/**
 * Holds the current theme. The browser keeps a copy in localStorage so the
 * right theme paints before anything loads; the signed-in user's account keeps
 * the real one, so a choice made on one device shows up on the others.
 * Must sit inside the QueryClientProvider.
 */
export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'vite-ui-theme'
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) ?? defaultTheme
  );
  const { savedTheme, save } = useThemePreference();

  // When the account's theme arrives (sign-in, page load) or changes on
  // another device, it wins over this browser's copy. Adjusted during render
  // rather than in an effect, so the page never paints the old theme first.
  const [appliedSavedTheme, setAppliedSavedTheme] = useState<Theme | undefined>();
  if (savedTheme !== appliedSavedTheme) {
    setAppliedSavedTheme(savedTheme);
    if (savedTheme) setTheme(savedTheme);
  }

  useEffect(() => {
    localStorage.setItem(storageKey, theme);
  }, [storageKey, theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme: (newTheme) => {
          const previous = theme;
          setTheme(newTheme);
          save(newTheme, () => setTheme(previous));
        }
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
