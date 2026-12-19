import type { Meta, StoryObj } from '@storybook/react';
import SnippetDiff from './SnippetDiff';

const BEFORE = `export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}`;

const AFTER = `/** Returns the value once it stops changing for \`delayMs\`. */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}`;

const meta = {
  title: 'Snippets/SnippetDiff',
  component: SnippetDiff,
  args: { before: BEFORE, after: AFTER, language: 'typescript' }
} satisfies Meta<typeof SnippetDiff>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Changes: Story = {};

export const FirstVersion: Story = { args: { before: '' } };

export const LongUnchangedStretch: Story = {
  args: {
    before: Array.from({ length: 30 }, (_, i) => `line ${i + 1}`).join('\n'),
    after: Array.from({ length: 30 }, (_, i) =>
      i === 14 ? 'line 15 changed' : `line ${i + 1}`
    ).join('\n'),
    language: 'plaintext'
  }
};
