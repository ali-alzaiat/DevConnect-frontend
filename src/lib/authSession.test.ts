import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { clearAccessToken, getAccessToken, refreshAccessToken } from './authSession';

let refreshCalls = 0;
const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('authSession', () => {
  beforeEach(() => {
    refreshCalls = 0;
    clearAccessToken();
  });

  it('stores the new access token after a refresh', async () => {
    server.use(
      http.post('*/v1/auth/refresh', () => {
        refreshCalls += 1;
        return HttpResponse.json({ token: 'fresh', user: { id: 1, email: 'a@b.c', name: 'A' } });
      })
    );

    await expect(refreshAccessToken()).resolves.toBe('fresh');
    expect(getAccessToken()).toBe('fresh');
    expect(localStorage.getItem('accessToken')).toBeNull();
  });

  it('shares one refresh between callers that ask at the same time', async () => {
    server.use(
      http.post('*/v1/auth/refresh', () => {
        refreshCalls += 1;
        return HttpResponse.json({ token: `t${refreshCalls}`, user: {} });
      })
    );

    const results = await Promise.all([
      refreshAccessToken(),
      refreshAccessToken(),
      refreshAccessToken()
    ]);

    expect(results).toEqual(['t1', 't1', 't1']);
    expect(refreshCalls).toBe(1);

    // A later call makes a new request
    await expect(refreshAccessToken()).resolves.toBe('t2');
  });

  it('resolves to null and forgets the token when the session has ended', async () => {
    server.use(http.post('*/v1/auth/refresh', () => new HttpResponse(null, { status: 401 })));

    await expect(refreshAccessToken()).resolves.toBeNull();
    expect(getAccessToken()).toBeNull();
  });
});
