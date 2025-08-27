import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { Platform } from 'react-native';

// API Configuration
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api';
const API_VERSION = 'v1';
const TIMEOUT = 30000; // 30 seconds

// Token management
let authToken: string | null = null;

interface RequestConfig extends RequestInit {
  timeout?: number;
  retries?: number;
  requiresAuth?: boolean;
  cacheKey?: string;
  cacheDuration?: number;
}

interface APIResponse<T = any> {
  data?: T;
  error?: string;
  status: number;
  success: boolean;
}

// Cache management
class CacheManager {
  private static instance: CacheManager;
  private cache: Map<string, { data: any; expiry: number }> = new Map();

  static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }

  async get(key: string): Promise<any | null> {
    // Check memory cache first
    const memoryCache = this.cache.get(key);
    if (memoryCache && memoryCache.expiry > Date.now()) {
      return memoryCache.data;
    }

    // Check AsyncStorage for persistent cache
    try {
      const stored = await AsyncStorage.getItem(`cache_${key}`);
      if (stored) {
        const { data, expiry } = JSON.parse(stored);
        if (expiry > Date.now()) {
          // Update memory cache
          this.cache.set(key, { data, expiry });
          return data;
        } else {
          // Clean expired cache
          await AsyncStorage.removeItem(`cache_${key}`);
        }
      }
    } catch (error) {
      console.error('Cache read error:', error);
    }

    return null;
  }

  async set(key: string, data: any, duration: number = 300000): Promise<void> {
    const expiry = Date.now() + duration;
    
    // Update memory cache
    this.cache.set(key, { data, expiry });

    // Persist to AsyncStorage
    try {
      await AsyncStorage.setItem(
        `cache_${key}`,
        JSON.stringify({ data, expiry })
      );
    } catch (error) {
      console.error('Cache write error:', error);
    }
  }

  async clear(): Promise<void> {
    this.cache.clear();
    
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache_'));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }
}

// Network status manager
class NetworkManager {
  private static instance: NetworkManager;
  private isConnected: boolean = true;
  private connectionType: string = 'unknown';

  static getInstance(): NetworkManager {
    if (!NetworkManager.instance) {
      NetworkManager.instance = new NetworkManager();
      NetworkManager.instance.init();
    }
    return NetworkManager.instance;
  }

  private init() {
    NetInfo.addEventListener(state => {
      this.isConnected = state.isConnected ?? true;
      this.connectionType = state.type;
    });
  }

  getStatus() {
    return {
      isConnected: this.isConnected,
      connectionType: this.connectionType,
    };
  }

  isOnline(): boolean {
    return this.isConnected;
  }

  isSlowConnection(): boolean {
    return this.connectionType === '2g' || this.connectionType === '3g';
  }
}

// Retry logic with exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0) {
      throw error;
    }
    
    await new Promise(resolve => setTimeout(resolve, delay));
    return retryWithBackoff(fn, retries - 1, delay * 2);
  }
}

// Main API client
class APIClient {
  private cache = CacheManager.getInstance();
  private network = NetworkManager.getInstance();

  // Set authentication token
  async setAuthToken(token: string | null) {
    authToken = token;
    if (token) {
      await AsyncStorage.setItem('authToken', token);
    } else {
      await AsyncStorage.removeItem('authToken');
    }
  }

  // Get authentication token
  async getAuthToken(): Promise<string | null> {
    if (!authToken) {
      authToken = await AsyncStorage.getItem('authToken');
    }
    return authToken;
  }

  // Clear authentication
  async clearAuth() {
    authToken = null;
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('user');
  }

  // Make API request
  private async request<T>(
    endpoint: string,
    config: RequestConfig = {}
  ): Promise<APIResponse<T>> {
    const {
      timeout = TIMEOUT,
      retries = 3,
      requiresAuth = false,
      cacheKey,
      cacheDuration,
      ...fetchConfig
    } = config;

    // Check network status
    if (!this.network.isOnline()) {
      // Try to return cached data if available
      if (cacheKey) {
        const cached = await this.cache.get(cacheKey);
        if (cached) {
          return {
            data: cached,
            status: 200,
            success: true,
          };
        }
      }
      
      return {
        error: 'No internet connection',
        status: 0,
        success: false,
      };
    }

    // Check cache first for GET requests
    if (fetchConfig.method === 'GET' && cacheKey) {
      const cached = await this.cache.get(cacheKey);
      if (cached) {
        return {
          data: cached,
          status: 200,
          success: true,
        };
      }
    }

    // Prepare headers
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'API-Version': API_VERSION,
      'Platform': Platform.OS,
      ...fetchConfig.headers,
    };

    // Add auth token if required
    if (requiresAuth || authToken) {
      const token = await this.getAuthToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      } else if (requiresAuth) {
        return {
          error: 'Authentication required',
          status: 401,
          success: false,
        };
      }
    }

    // Add network information for optimization
    if (this.network.isSlowConnection()) {
      headers['Save-Data'] = 'on';
      headers['Network-Information'] = this.network.getStatus().connectionType;
    }

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await retryWithBackoff(
        async () => {
          const res = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...fetchConfig,
            headers,
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          const contentType = res.headers.get('content-type');
          let data;

          if (contentType?.includes('application/json')) {
            data = await res.json();
          } else {
            data = await res.text();
          }

          if (!res.ok) {
            throw new Error(data.error || `HTTP ${res.status}`);
          }

          // Cache successful GET requests
          if (fetchConfig.method === 'GET' && cacheKey && data) {
            await this.cache.set(cacheKey, data, cacheDuration);
          }

          return {
            data,
            status: res.status,
            success: true,
          };
        },
        retries
      );

      return response;
    } catch (error: any) {
      clearTimeout(timeoutId);

      // Try to return cached data on error
      if (cacheKey) {
        const cached = await this.cache.get(cacheKey);
        if (cached) {
          return {
            data: cached,
            status: 200,
            success: true,
          };
        }
      }

      return {
        error: error.message || 'Request failed',
        status: error.status || 0,
        success: false,
      };
    }
  }

  // HTTP methods
  async get<T>(endpoint: string, config?: RequestConfig): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string, config?: RequestConfig): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: 'DELETE' });
  }

  async patch<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // Upload file
  async upload<T>(
    endpoint: string,
    formData: FormData,
    config?: RequestConfig
  ): Promise<APIResponse<T>> {
    const headers = { ...config?.headers };
    delete headers['Content-Type']; // Let browser set multipart boundary

    return this.request<T>(endpoint, {
      ...config,
      method: 'POST',
      body: formData as any,
      headers,
    });
  }
}

// Export singleton instance
export const api = new APIClient();

// Feature-specific API services
export * from './auth';
export * from './education';
export * from './quran';
export * from './halaqah';
export * from './prayers';
export * from './announcements';
export * from './events';
export * from './donations';
export * from './notifications';