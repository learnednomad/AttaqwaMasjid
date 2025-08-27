import { api } from './index';

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: 'admin' | 'teacher' | 'moderator' | 'user';
    isParent?: boolean;
    isTeacher?: boolean;
    profilePicture?: string;
  };
}

export interface RegisterResponse extends LoginResponse {}

export const authAPI = {
  // Login with email and password
  async login(email: string, password: string) {
    return api.post<LoginResponse>('/auth/login', { email, password });
  },

  // Register new user
  async register(email: string, password: string, name: string) {
    return api.post<RegisterResponse>('/auth/register', { 
      email, 
      password, 
      name 
    });
  },

  // Logout
  async logout() {
    return api.post<{ success: boolean }>('/auth/logout', {}, {
      requiresAuth: true,
    });
  },

  // Verify token validity
  async verifyToken() {
    return api.get<{ valid: boolean; user?: any }>('/auth/verify', {
      requiresAuth: true,
      cacheKey: 'auth-verify',
      cacheDuration: 300000, // 5 minutes
    });
  },

  // Refresh token
  async refreshToken() {
    return api.post<{ token: string }>('/auth/refresh', {}, {
      requiresAuth: true,
    });
  },

  // Update profile
  async updateProfile(updates: any) {
    return api.put<any>('/user/profile', updates, {
      requiresAuth: true,
    });
  },

  // Change password
  async changePassword(currentPassword: string, newPassword: string) {
    return api.post<{ success: boolean }>('/auth/change-password', {
      currentPassword,
      newPassword,
    }, {
      requiresAuth: true,
    });
  },

  // Request password reset
  async requestPasswordReset(email: string) {
    return api.post<{ success: boolean }>('/auth/forgot-password', { email });
  },

  // Reset password with token
  async resetPassword(token: string, newPassword: string) {
    return api.post<{ success: boolean }>('/auth/reset-password', {
      token,
      newPassword,
    });
  },

  // Social authentication
  async socialLogin(provider: 'google' | 'facebook' | 'apple', token: string) {
    return api.post<LoginResponse>('/auth/social', {
      provider,
      token,
    });
  },

  // Delete account
  async deleteAccount(password: string) {
    return api.delete<{ success: boolean }>('/user/account', {
      requiresAuth: true,
      body: JSON.stringify({ password }),
    });
  },
};