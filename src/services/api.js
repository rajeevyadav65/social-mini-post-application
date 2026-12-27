import axios from 'axios';
import { mockApi } from './mockApi';

/**
 * Toggle mock mode with VITE_USE_MOCK="true" (defaults to mock when unset so
 * the frontend is immediately demoable before the Express backend is running).
 */
export const USE_MOCK =
  import.meta.env.VITE_USE_MOCK === undefined
    ? true
    : String(import.meta.env.VITE_USE_MOCK).toLowerCase() === 'true';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Shared Axios instance for the real Node.js + Express + MongoDB backend.
 */
export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Auth request interceptor: attach JWT from localStorage on every API call
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tp_token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: notify the app when a live JWT expires or is rejected
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && !USE_MOCK) {
      localStorage.removeItem('tp_token');
      localStorage.removeItem('tp_user');
      window.dispatchEvent(new Event('tp:unauthorized'));
    }
    return Promise.reject(error);
  }
);

/**
 * Extracts a clean, user-friendly error message from Axios or mock API errors.
 * @param {any} error
 * @param {string} fallback
 * @returns {string}
 */
export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

/**
 * Unified API service matching the exact backend contract.
 */
export const authService = {
  async signup({ username, email, password }) {
    if (USE_MOCK) return mockApi.signup({ username, email, password });
    const { data } = await apiClient.post('/auth/signup', { username, email, password });
    return data;
  },
  async login({ email, password }) {
    if (USE_MOCK) return mockApi.login({ email, password });
    const { data } = await apiClient.post('/auth/login', { email, password });
    return data;
  },
};

export const postService = {
  async getPosts({ page = 1, limit = 10 } = {}) {
    if (USE_MOCK) return mockApi.getPosts({ page, limit });
    const { data } = await apiClient.get('/posts', { params: { page, limit } });
    return data;
  },

  /**
   * Accepts either `{ text, imageFile }` or raw FormData / JSON matching
   * POST /api/posts (multipart or JSON: text?, image?).
   */
  async createPost({ text = '', imageFile = null }) {
    if (USE_MOCK) {
      return mockApi.createPost({ text, image: imageFile });
    }
    if (imageFile) {
      const formData = new FormData();
      if (text) formData.append('text', text);
      formData.append('image', imageFile);
      const { data } = await apiClient.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    }
    const { data } = await apiClient.post('/posts', { text });
    return data;
  },

  async toggleLike(postId) {
    if (USE_MOCK) return mockApi.toggleLike(postId);
    const { data } = await apiClient.put(`/posts/${postId}/like`);
    return data;
  },

  async addComment(postId, text) {
    if (USE_MOCK) return mockApi.addComment(postId, { text });
    const { data } = await apiClient.post(`/posts/${postId}/comment`, { text });
    return data;
  },
};
