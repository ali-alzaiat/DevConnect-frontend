import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type { CommentResponseDto, CreateCommentDto } from '@/api/model';
import CommentsSection from './CommentsSection';

const comment = (over: Partial<CommentResponseDto> = {}): CommentResponseDto => ({
  id: 1,
  body: 'Great **write-up**',
  author: { id: 2, name: 'Grace Hopper' },
  parentId: null,
  createdAt: new Date().toISOString(),
  editedAt: null,
  deleted: false,
  canEdit: false,
  canDelete: false,
  replyCount: 0,
  replies: [],
  ...over
});

const page = (data: CommentResponseDto[], total = data.length) => ({
  data,
  meta: { page: 1, limit: 20, total, totalPages: total ? 1 : 0 }
});

let posted: CreateCommentDto[] = [];
let listed: URLSearchParams[] = [];
const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  posted = [];
  listed = [];
});
afterAll(() => server.close());

const renderSection = (count = 1) =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <CommentsSection subject={{ type: 'ARTICLE', id: 5 }} count={count} />
    </QueryClientProvider>
  );

describe('CommentsSection', () => {
  it('shows comments with their replies and Markdown', async () => {
    server.use(
      http.get('*/v1/comments', ({ request }) => {
        listed.push(new URL(request.url).searchParams);
        return HttpResponse.json(
          page([
            comment({
              replyCount: 1,
              replies: [
                comment({
                  id: 2,
                  parentId: 1,
                  body: 'Agreed',
                  author: { id: 3, name: 'Alan Turing' }
                })
              ]
            })
          ])
        );
      })
    );
    renderSection(2);

    expect(await screen.findByText('write-up')).toBeTruthy();
    expect(screen.getByText('write-up').tagName).toBe('STRONG');
    const replies = screen.getByRole('list', { name: 'Replies to Grace Hopper' });
    expect(within(replies).getByText('Agreed')).toBeTruthy();
    expect(screen.getByRole('heading', { name: '2 comments' })).toBeTruthy();
    expect(listed[0].get('targetType')).toBe('ARTICLE');
    expect(listed[0].get('targetId')).toBe('5');
    expect(listed[0].get('order')).toBe('newest');
  });

  it('posts a comment and a reply to the thread', async () => {
    server.use(
      http.get('*/v1/comments', () => HttpResponse.json(page([comment()]))),
      http.post('*/v1/comments', async ({ request }) => {
        posted.push((await request.json()) as CreateCommentDto);
        return HttpResponse.json(comment({ id: 9 }), { status: 201 });
      }),
      http.get('*/v1/article/5', () => HttpResponse.json({}))
    );
    renderSection();
    await screen.findByText('write-up');

    fireEvent.change(screen.getByLabelText('Write a comment'), { target: { value: '  Hello  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Comment' }));
    await waitFor(() => expect(posted).toHaveLength(1));
    expect(posted[0]).toEqual({ targetType: 'ARTICLE', targetId: 5, body: 'Hello' });
    await waitFor(() =>
      expect((screen.getByLabelText('Write a comment') as HTMLTextAreaElement).value).toBe('')
    );

    fireEvent.click(screen.getByRole('button', { name: /Reply/ }));
    fireEvent.change(screen.getByLabelText('Reply to Grace Hopper'), {
      target: { value: 'Thanks' }
    });
    const replyForm = screen.getByLabelText('Reply to Grace Hopper').closest('form')!;
    fireEvent.click(within(replyForm).getByRole('button', { name: 'Reply' }));
    await waitFor(() => expect(posted).toHaveLength(2));
    expect(posted[1]).toMatchObject({ body: 'Thanks', parentId: 1 });
  });

  it('only offers edit and delete where the API allows them', async () => {
    server.use(
      http.get('*/v1/comments', () =>
        HttpResponse.json(
          page([
            comment({ id: 1, canEdit: true, canDelete: true }),
            comment({ id: 2, body: 'Other', author: { id: 4, name: 'Linus' } })
          ])
        )
      )
    );
    renderSection(2);
    await screen.findByText('Other');
    expect(screen.getAllByRole('button', { name: /Edit/ })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /Delete/ })).toHaveLength(1);
  });

  it('shows a deleted comment that still has replies', async () => {
    server.use(
      http.get('*/v1/comments', () =>
        HttpResponse.json(
          page([
            comment({
              deleted: true,
              body: '',
              author: null,
              replyCount: 1,
              replies: [comment({ id: 2, parentId: 1, body: 'Still here' })]
            })
          ])
        )
      )
    );
    renderSection(1);
    expect(await screen.findByText('This comment was deleted.')).toBeTruthy();
    expect(screen.getByText('Still here')).toBeTruthy();
  });

  it('invites the first comment when there are none', async () => {
    server.use(http.get('*/v1/comments', () => HttpResponse.json(page([]))));
    renderSection(0);
    expect(await screen.findByText('No comments yet. Start the discussion.')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Comments' })).toBeTruthy();
  });
});
