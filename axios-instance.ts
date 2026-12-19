import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import {
  AUTH_ROUTES_WITHOUT_REFRESH,
  getAccessToken,
  refreshAccessToken
} from './src/lib/authSession';

// Dedicated Axios instance for the generated API client. `withCredentials`
// lets the browser send the refresh token cookie to the auth routes.
export const customInstance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true
});

// Attach the in-memory access token to every request.
customInstance.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

const canRefresh = (config: RetriableConfig | undefined): config is RetriableConfig =>
  !!config && !config._retried && !AUTH_ROUTES_WITHOUT_REFRESH.includes(config.url ?? '');

// On a 401, refresh the access token once and retry the request with it.
// If the refresh fails the session is over: when the request carried a token
// (it expired while the app was open) go to the login page. Requests without
// one (e.g. /auth/me on the login page) just reject, so pages don't reload in
// a loop.
customInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    if (error.response?.status !== 401 || !canRefresh(config)) {
      return Promise.reject(error);
    }

    config._retried = true;
    const hadToken = !!config.headers?.Authorization;
    const token = await refreshAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      return customInstance(config);
    }

    if (hadToken) window.location.href = '/login';
    return Promise.reject(error);
  }
);

// Export a wrapper function that Orval will use
export const customFetch = async <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig
): Promise<T> => {
  const response = await customInstance({
    ...config,
    ...options
  });

  return response.data;
};
