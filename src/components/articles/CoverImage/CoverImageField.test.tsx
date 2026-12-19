import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import CoverImageField from './CoverImageField';

const pickFile = (file: File) =>
  fireEvent.change(screen.getByLabelText('Cover image'), { target: { files: [file] } });

describe('CoverImageField', () => {
  it('passes a picked image up', () => {
    const onChange = vi.fn();
    render(<CoverImageField value={undefined} onChange={onChange} />);

    const file = new File(['x'], 'cover.png', { type: 'image/png' });
    pickFile(file);

    expect(onChange).toHaveBeenCalledWith(file);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('refuses files that are not PNG, JPEG or WebP', () => {
    const onChange = vi.fn();
    render(<CoverImageField value={undefined} onChange={onChange} />);

    pickFile(new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' }));

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toMatch(/PNG, JPEG or WebP/);
  });

  it('removes the current cover', () => {
    const onChange = vi.fn();
    render(
      <CoverImageField
        currentUrl="https://cdn.test/covers/a.png"
        value={undefined}
        onChange={onChange}
      />
    );

    expect(screen.getByAltText('Cover preview').getAttribute('src')).toBe(
      'https://cdn.test/covers/a.png'
    );
    fireEvent.click(screen.getByRole('button', { name: /Remove/ }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('shows nothing once removal is pending', () => {
    render(
      <CoverImageField currentUrl="https://cdn.test/covers/a.png" value={null} onChange={vi.fn()} />
    );
    expect(screen.queryByAltText('Cover preview')).toBeNull();
    expect(screen.getByText('Add a cover image')).toBeTruthy();
  });
});
