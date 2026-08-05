import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost/cloudnotes/backend/public';
export const BASE_URL = `${API_URL}/api`;

const TOKEN_KEY = 'cn_access_token';
const REFRESH_KEY = 'cn_refresh_token';

export const tokenStore = {
  get access() {
    return localStorage.getItem(TOKEN_KEY);
  },
  get refresh() {
    return localStorage.getItem(REFRESH_KEY);
  },
  set(pair) {
    if (pair?.access_token) localStorage.setItem(TOKEN_KEY, pair.access_token);
    if (pair?.refresh_token) localStorage.setItem(REFRESH_KEY, pair.refresh_token);
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = tokenStore.access;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let queue = [];

const flushQueue = (error = null) => {
  queue.forEach((promise) => (error ? promise.reject(error) : promise.resolve()));
  queue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    // Token expired — try to refresh once, replay queued requests.
    if (status === 401 && !original?._retry && tokenStore.refresh && !original.url.includes('/auth/')) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          queue.push({ resolve, reject });
        })
          .then(() => api(original))
          .catch(() => {
            tokenStore.clear();
            window.location.href = '/login';
            return Promise.reject(error);
          });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {
          refresh_token: tokenStore.refresh,
        });
        tokenStore.set(data.data);
        flushQueue();
        return api(original);
      } catch (refreshError) {
        flushQueue(refreshError);
        tokenStore.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Normalises API errors into a readable message.
 */
export const getErrorMessage = (error, fallback = 'Something went wrong.') => {
  if (error?.response?.data?.message) {
    const { errors } = error.response.data;
    if (errors && typeof errors === 'object') {
      const first = Object.values(errors)[0];
      if (first) return `${first}`;
    }
    return error.response.data.message;
  }
  if (error?.message === 'Network Error') {
    return 'Network error. Check your connection.';
  }
  return fallback;
};

export default api;
