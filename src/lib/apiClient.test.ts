import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { customFetch } from '../../axios-instance';
import { clearAccessToken, getAccessToken, setAccessToken } from './authSession';

// Tests for the generated client's axios instance: the 401 refresh-and-retry.
const server = setupServer();
let refreshCalls = 0;
let seenTokens: (string | null)[] = [];

const meHandler = http.get('*/v1/auth/me', ({ request }) => {
  const auth = request.headers.get('Authorization');
  seenTokens.push(auth);
  return auth === 'Bearer fresh'
    ? HttpResponse.json({ id: 1, name: 'Maya' })
    : new HttpResponse(null, { status: 401 });
});
const refreshOk = http.post('*/v1/auth/refresh', () => {
  refreshCalls += 1;
  return HttpResponse.json({ token: 'fresh', user: {} });
});
const refreshFails = http.post('*/v1/auth/refresh', () => {
  refreshCalls += 1;
  return new HttpResponse(null, { status: 401 });
});

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('API client', () => {
  const originalLocation = window.location;

  beforeEach(() => {
    refreshCalls = 0;
    seenTokens = [];
    clearAccessToken();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, href: 'http://localhost/home' }
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', { configurable: true, value: originalLocation });
  });

  it('sends the in-memory access token', async () => {
    server.use(meHandler);
    setAccessToken('fresh');

    await expect(customFetch({ url: '/v1/auth/me', method: 'GET' })).resolves.toEqual({
      id: 1,
      name: 'Maya'
    });
    expect(seenTokens).toEqual(['Bearer fresh']);
  });

  it('refreshes once on a 401 and retries with the new token', async () => {
    server.use(meHandler, refreshOk);
    setAccessToken('expired');

    await expect(customFetch({ url: '/v1/auth/me', method: 'GET' })).resolves.toEqual({
      id: 1,
      name: 'Maya'
    });
    expect(seenTokens).toEqual(['Bearer expired', 'Bearer fresh']);
    expect(refreshCalls).toBe(1);
    expect(getAccessToken()).toBe('fresh');
  });

  it('restores the session on page load, when there is no token yet', async () => {
    server.use(meHandler, refreshOk);

    await expect(customFetch({ url: '/v1/auth/me', method: 'GET' })).resolves.toMatchObject({
      id: 1
    });
    expect(seenTokens).toEqual([null, 'Bearer fresh']);
  });

  it('sends the user to login when the session has ended', async () => {
    server.use(meHandler, refreshFails);
    setAccessToken('expired');

    await expect(customFetch({ url: '/v1/auth/me', method: 'GET' })).rejects.toMatchObject({
      response: { status: 401 }
    });
    expect(refreshCalls).toBe(1);
    expect(window.location.href).toBe('/login');
  });

  it('just rejects when signed out and no token was sent', async () => {
    server.use(meHandler, refreshFails);

    await expect(customFetch({ url: '/v1/auth/me', method: 'GET' })).rejects.toBeDefined();
    expect(window.location.href).toBe('http://localhost/home');
  });

  it('does not refresh when the login itself fails', async () => {
    server.use(
      refreshOk,
      http.post('*/v1/auth/login', () => new HttpResponse(null, { status: 401 }))
    );

    await expect(
      customFetch({ url: '/v1/auth/login', method: 'POST', data: {} })
    ).rejects.toBeDefined();
    expect(refreshCalls).toBe(0);
  });

  it('refreshes only once when several requests fail together', async () => {
    const slowRefresh = http.post('*/v1/auth/refresh', async () => {
      refreshCalls += 1;
      await new Promise((resolve) => setTimeout(resolve, 20));
      return HttpResponse.json({ token: 'fresh', user: {} });
    });
    server.use(meHandler, slowRefresh);
    setAccessToken('expired');
    const spy = vi.fn();

    await Promise.all(
      [1, 2, 3].map(() => customFetch({ url: '/v1/auth/me', method: 'GET' }).then(spy))
    );

    expect(spy).toHaveBeenCalledTimes(3);
    expect(refreshCalls).toBe(1);
  });
});
