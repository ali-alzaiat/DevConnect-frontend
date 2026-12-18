import axios from 'axios';
import type { LoginResponseDto } from '@/api/model';

/**
 * The access token lives only in memory, never in localStorage, so a script
 * injected into the page cannot read a long-lived credential. On a reload it
 * is gone, and the app gets a new one with the refresh token, which the
 * backend keeps in an httpOnly cookie that page scripts can't see.
 */
let accessToken: string | null = null;
let pendingRefresh: Promise<string | null> | null = null;

/** Auth routes that never trigger a refresh-and-retry when they answer 401. */
export const AUTH_ROUTES_WITHOUT_REFRESH = [
  '/v1/auth/login',
  '/v1/auth/signup',
  '/v1/auth/refresh',
  '/v1/auth/logout',
  '/v1/auth/forgot-password',
  '/v1/auth/reset-password'
];

export const REFRESH_URL = '/v1/auth/refresh';

export const getAccessToken = () => accessToken;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export const clearAccessToken = () => setAccessToken(null);

/**
 * A bare client for the refresh call, so it doesn't go through the app
 * client's 401 handling (which would call refresh again).
 */
const refreshClient = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true
});

/**
 * Asks the backend for a new access token using the refresh token cookie.
 * Calls made while one is already running share it, so ten requests failing
 * with 401 at once cause one refresh, not ten.
 * Resolves to the new token, or `null` when the session has ended.
 */
export const refreshAccessToken = (): Promise<string | null> => {
  pendingRefresh ??= refreshClient
    .post<LoginResponseDto>(REFRESH_URL)
    .then(({ data }) => {
      setAccessToken(data.token);
      return data.token;
    })
    .catch(() => {
      clearAccessToken();
      return null;
    })
    .finally(() => {
      pendingRefresh = null;
    });
  return pendingRefresh;
};
