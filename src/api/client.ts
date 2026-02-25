import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import Constants from 'expo-constants';

const baseURL =
  process.env.EXPO_PUBLIC_API_URL ||
  Constants.expoConfig?.extra?.apiUrl ||
  'http://localhost:4000/api';

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

let accessToken: string | null = null;
let refreshCallback: (() => Promise<string | null>) | null = null;
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

export const setClientTokens = (token: string | null) => {
  accessToken = token;
};

export const registerRefreshCallback = (
  callback: (() => Promise<string | null>) | null
) => {
  refreshCallback = callback;
};

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

const shouldAttemptRefresh = (error: AxiosError) => {
  const status = error.response?.status;
  return status === 401;
};

const performRefresh = async (): Promise<string | null> => {
  if (!refreshCallback) {
    return null;
  }

  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;
  refreshPromise = refreshCallback()
    .then((token) => token)
    .finally(() => {
      isRefreshing = false;
      refreshPromise = null;
    });

  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!shouldAttemptRefresh(error)) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    const newToken = await performRefresh();

    if (!newToken) {
      return Promise.reject(error);
    }

    setClientTokens(newToken);
    originalRequest.headers = originalRequest.headers || {};
    originalRequest.headers.Authorization = `Bearer ${newToken}`;

    return api(originalRequest);
  }
);

export { api };
