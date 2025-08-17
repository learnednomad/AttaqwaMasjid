import { Env } from '@env';
import axios from 'axios';
import { Platform } from 'react-native';

import { getToken, removeToken } from '@/lib/auth/utils';

// Auto-detect API URL for different platforms and environments
const getAPIURL = () => {
  if (__DEV__) {
    // Development environment - use network IP for mobile simulators
    if (Platform.OS === 'ios') {
      // iOS Simulator needs host machine IP (from Next.js startup: http://10.20.11.2:3000)
      return 'http://10.20.11.2:3001/api';
    } else if (Platform.OS === 'android') {
      // Android emulator uses special IP for localhost
      return 'http://10.0.2.2:3001/api';
    }
    // Web or other platforms
    return 'http://localhost:3001/api';
  }

  // Production environment
  return Env.API_URL || 'https://api.attaqwa.org/api';
};

export const networkClient = axios.create({
  baseURL: getAPIURL(),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Enhanced request interceptor with Islamic context
networkClient.interceptors.request.use(
  async (config) => {
    // Add authentication token
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add Islamic request context
    config.headers['X-Islamic-App'] = 'AttaqwaMasjid';
    config.headers['X-Request-Context'] = 'prayer-times';

    console.log(
      `Islamic API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`
    );
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Enhanced response interceptor with Islamic error handling
networkClient.interceptors.response.use(
  (response) => {
    console.log(
      `Islamic API Success: ${response.config.url} (${response.status})`
    );
    return response;
  },
  async (error) => {
    console.error(`Islamic API Error: ${error.config?.url}`, error.message);

    // Handle authentication errors
    if (error.response?.status === 401) {
      await removeToken();
      // Could emit event for login redirect
    }

    // Add Islamic context to error messages for better UX
    if (error.code === 'NETWORK_ERROR' || !error.response) {
      error.islamicContext = {
        type: 'network',
        message: 'Connection issue - using offline Islamic data, In Sha Allah',
        arabicDua: 'حسبنا الله ونعم الوكيل', // Allah is sufficient for us and He is the best disposer of affairs
        action: 'retrying_with_fallback',
      };
    } else if (error.response?.status >= 500) {
      error.islamicContext = {
        type: 'server',
        message:
          'Service temporarily unavailable - please try again, In Sha Allah',
        arabicDua: 'اللهم يسر ولا تعسر', // O Allah, make it easy and do not make it difficult
        action: 'using_cached_data',
      };
    }

    return Promise.reject(error);
  }
);

// Export both clients for different use cases
export { networkClient as client }; // Make it compatible with existing imports
