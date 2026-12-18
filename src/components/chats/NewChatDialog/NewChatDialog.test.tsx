import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import NewChatDialog from './NewChatDialog';

const findPeople = vi.fn();

vi.mock('@/api/generated/chats/chats', () => ({
  useFindPeople: (...args: unknown[]) => findPeople(...args)
}));

vi.mock('@/hooks/api/useCreateChat', () => ({
  useCreateChat: () => ({ mutateAsync: vi.fn(), isPending: false })
}));

describe('NewChatDialog', () => {
  beforeEach(() => {
    findPeople.mockReset();
  });

  it('lists people from the chat people search, names only', () => {
    findPeople.mockReturnValue({
      data: [
        { id: 2, name: 'Sara Khaled' },
        { id: 3, name: 'Omar Fathy' }
      ],
      isLoading: false
    });
    render(<NewChatDialog open onOpenChange={vi.fn()} onCreated={vi.fn()} />);

    expect(screen.getByText('Sara Khaled')).toBeTruthy();
    expect(screen.getByText('Omar Fathy')).toBeTruthy();
    expect(findPeople).toHaveBeenCalledWith(
      { q: undefined, limit: 20 },
      { query: { enabled: true } }
    );
  });

  it('shows an empty state when nobody matches', () => {
    findPeople.mockReturnValue({ data: [], isLoading: false });
    render(<NewChatDialog open onOpenChange={vi.fn()} onCreated={vi.fn()} />);

    expect(screen.getByText('No people found.')).toBeTruthy();
  });
});
