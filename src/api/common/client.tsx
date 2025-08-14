import { Env } from '@env';
import axios from 'axios';

import { getToken, removeToken } from '@/lib/auth/utils';

export const client = axios.create({
  baseURL: Env.API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
client.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await removeToken();
      // Redirect to login
      // You might want to emit an event or use a global state to handle this
    }

    // Add Islamic context to error messages
    if (error.code === 'NETWORK_ERROR' || !error.response) {
      error.islamicContext = {
        type: 'network',
        message: "Connection issue - we'll keep trying, In Sha Allah",
      };
    } else if (error.response?.status >= 500) {
      error.islamicContext = {
        type: 'server',
        message:
          'Service temporarily unavailable - please try again shortly, In Sha Allah',
      };
    }

    return Promise.reject(error);
  }
);
