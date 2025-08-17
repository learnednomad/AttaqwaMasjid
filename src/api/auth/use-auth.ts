import { useMutation } from '@tanstack/react-query';

import { signIn as setAuthToken, signOut as clearAuthToken } from '@/lib/auth';
import type { User } from '@/types';

import { client } from '../common/client';

interface LoginParams {
  email: string;
  password: string;
  role?: 'admin' | 'moderator' | 'user' | 'student' | 'teacher' | 'instructor';
}

interface RegisterParams {
  email: string;
  password: string;
  name: string;
  phoneNumber?: string;
}

interface AuthResponse {
  user: User;
  token: {
    access: string;
    refresh: string;
  };
}

// Login
const login = async (params: LoginParams): Promise<AuthResponse> => {
  const { data } = await client.post('/auth/login', params);
  return data;
};

// Register
const register = async (params: RegisterParams): Promise<AuthResponse> => {
  const { data } = await client.post('/auth/register', params);
  return data;
};

// Logout
const logout = async (): Promise<void> => {
  await client.post('/auth/logout');
};

// Get current user
const _getCurrentUser = async (): Promise<User> => {
  const { data } = await client.get('/auth/me');
  return data;
};

// Refresh token
const _refreshToken = async (
  refreshToken: string
): Promise<{ access: string; refresh: string }> => {
  const { data } = await client.post('/auth/refresh', { refreshToken });
  return data;
};

// Forgot password
const forgotPassword = async (email: string): Promise<{ message: string }> => {
  const { data } = await client.post('/auth/forgot-password', { email });
  return data;
};

// Reset password
const resetPassword = async (
  token: string,
  newPassword: string
): Promise<{ message: string }> => {
  const { data } = await client.post('/auth/reset-password', {
    token,
    newPassword,
  });
  return data;
};

// Hooks
export const useLogin = () => {
  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      // Include user data in the token
      const tokenWithUser = {
        ...data.token,
        user: {
          id: data.user.id,
          email: data.user.email,
          name: data.user.name,
          role: data.user.role,
        },
      };
      setAuthToken(tokenWithUser);
    },
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: register,
    onSuccess: (data) => {
      // Include user data in the token
      const tokenWithUser = {
        ...data.token,
        user: {
          id: data.user.id,
          email: data.user.email,
          name: data.user.name,
          role: data.user.role,
        },
      };
      setAuthToken(tokenWithUser);
    },
  });
};

export const useLogout = () => {
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      clearAuthToken();
    },
    onError: () => {
      // Clear token even if API call fails
      clearAuthToken();
    },
  });
};

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: forgotPassword,
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: ({
      token,
      newPassword,
    }: {
      token: string;
      newPassword: string;
    }) => resetPassword(token, newPassword),
  });
};
