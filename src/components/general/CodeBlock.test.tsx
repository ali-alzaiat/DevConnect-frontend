import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import CodeBlock from './CodeBlock';

describe('CodeBlock', () => {
  it('shows the language name and colors the code once the grammar loads', async () => {
    const { container } = render(<CodeBlock code={'const a = 1;'} language="ts" />);
    expect(screen.getByText('TypeScript')).toBeTruthy();
    await waitFor(() => {
      const keyword = [...container.querySelectorAll<HTMLElement>('code span[style]')].find(
        (el) => el.textContent === 'const'
      );
      expect(keyword?.style.color).toBe('var(--syntax-token-keyword)');
    });
  });

  it('leaves plain text uncolored', () => {
    const { container } = render(<CodeBlock code="hello" language="plaintext" />);
    expect(screen.getByText('Plain text')).toBeTruthy();
    expect(container.querySelector('code span[style]')).toBeNull();
  });

  it('numbers lines and copies the full code', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<CodeBlock code={'a\nb\nc'} />);
    expect(screen.getByText('3')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(writeText).toHaveBeenCalledWith('a\nb\nc');
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeTruthy();
  });
});
