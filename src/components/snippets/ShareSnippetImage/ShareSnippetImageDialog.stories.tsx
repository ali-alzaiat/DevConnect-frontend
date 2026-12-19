import type { Meta, StoryObj } from '@storybook/react';
import ShareSnippetImageDialog from './ShareSnippetImageDialog';

const TS = `import { useEffect, useState } from 'react';

/** Returns the value once it stops changing for \`delay\` ms. */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}`;

const meta = {
  title: 'Snippets/ShareSnippetImageDialog',
  component: ShareSnippetImageDialog,
  args: {
    open: true,
    onOpenChange: () => undefined,
    title: 'useDebounce.ts',
    code: TS,
    language: 'typescript'
  }
} satisfies Meta<typeof ShareSnippetImageDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TypeScript: Story = {};

export const PlainText: Story = {
  args: { title: 'notes.txt', code: 'Nothing to color here.\nJust text.', language: 'plaintext' }
};
