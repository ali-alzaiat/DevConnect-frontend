import type { Meta, StoryObj } from '@storybook/react';
import CodeBlock from './CodeBlock';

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
  title: 'General/CodeBlock',
  component: CodeBlock,
  args: { code: TS, language: 'typescript', title: 'useDebounce.ts' }
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TypeScript: Story = {};

export const Python: Story = {
  args: {
    title: 'retry.py',
    language: 'python',
    code: `import time

def retry(fn, attempts=3, wait=0.5):
    """Call fn until it succeeds or attempts run out."""
    for i in range(attempts):
        try:
            return fn()
        except Exception:
            if i == attempts - 1:
                raise
            time.sleep(wait * 2 ** i)`
  }
};

export const PlainText: Story = {
  args: { title: 'notes.txt', language: 'plaintext', code: 'Nothing to color here.\nJust lines.' }
};

export const Preview: Story = {
  args: {
    title: undefined,
    showCopy: false,
    showLineNumbers: false,
    showLanguage: false,
    maxLines: 6,
    reserveLines: 6
  }
};
