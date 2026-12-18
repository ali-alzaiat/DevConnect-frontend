import { Monitor, Moon, Sun } from 'lucide-react';
import Page from '../general/Page';
import PageHeader from '../general/PageHeader';
import { useTheme } from '../../hooks/useTheme';
import type { Theme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';

const options: { value: Theme; label: string; hint: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', hint: 'Bright surfaces, for daylight', icon: Sun },
  { value: 'dark', label: 'Dark', hint: 'Easier on the eyes at night', icon: Moon },
  { value: 'system', label: 'System', hint: "Follows your device's setting", icon: Monitor }
];

/** A small drawing of the app in one theme, so the choice is visible before it's made. */
const ThemePreview = ({ theme }: { theme: Theme }) => {
  const pane = (mode: 'light' | 'dark') => (
    <div className={cn(mode, 'flex h-full flex-1 gap-1.5 bg-canvas p-1.5')}>
      <div className="flex w-1/4 flex-col gap-1 pt-1">
        <span className="h-1.5 w-3/4 rounded-full bg-primary" />
        <span className="h-1.5 w-full rounded-full bg-muted-foreground/30" />
        <span className="h-1.5 w-2/3 rounded-full bg-muted-foreground/30" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 rounded-md bg-background p-2">
        <span className="h-2 w-1/2 rounded-full bg-foreground/80" />
        <span className="h-1.5 w-5/6 rounded-full bg-muted-foreground/30" />
        <div className="mt-auto flex gap-1">
          <span className="h-5 flex-1 rounded border bg-card" />
          <span className="h-5 flex-1 rounded border bg-card" />
        </div>
      </div>
    </div>
  );
  return (
    <div className="flex h-24 overflow-hidden rounded-lg border">
      {theme === 'system' ? (
        <>
          {pane('light')}
          {pane('dark')}
        </>
      ) : (
        pane(theme)
      )}
    </div>
  );
};

const Preferences = () => {
  const { theme, setTheme } = useTheme();

  return (
    <Page width="reading">
      <PageHeader
        title="Preferences"
        description="Choose how DevConnect looks. Your choice is saved to your account and follows you to every device."
      />
      <section aria-labelledby="pref-theme">
        <h2 id="pref-theme" className="mb-4 text-lg font-semibold">
          Theme
        </h2>
        <div role="radiogroup" aria-labelledby="pref-theme" className="grid gap-4 sm:grid-cols-3">
          {options.map((option) => {
            const checked = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => setTheme(option.value)}
                className={cn(
                  'flex flex-col gap-3 rounded-xl border bg-card p-3 text-left outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  checked ? 'border-primary ring-1 ring-primary' : 'hover:border-foreground/25'
                )}
              >
                <ThemePreview theme={option.value} />
                <span className="flex items-start gap-2 px-1">
                  <option.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <span>
                    <span className="block text-sm font-medium">{option.label}</span>
                    <span className="block text-xs text-muted-foreground">{option.hint}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'ml-auto mt-0.5 size-4 shrink-0 rounded-full border',
                      checked && 'border-[5px] border-primary'
                    )}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </Page>
  );
};

export default Preferences;
