import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '@/services/api';
import { authAPI } from '@/services/api/auth';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'teacher' | 'moderator' | 'user';
  isParent?: boolean;
  isTeacher?: boolean;
  profilePicture?: string;
  preferences?: {
    language: 'en' | 'ar';
    notifications: boolean;
    theme: 'light' | 'dark' | 'auto';
  };
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthState();
  }, []);

  async function checkAuthState() {
    try {
      setIsLoading(true);
      
      // Check for stored auth data
      const [storedToken, storedUser] = await Promise.all([
        AsyncStorage.getItem('authToken'),
        AsyncStorage.getItem('user'),
      ]);

      if (storedToken && storedUser) {
        // Set token in API client
        await api.setAuthToken(storedToken);
        
        // Parse and set user
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        // Verify token is still valid
        const response = await authAPI.verifyToken();
        if (!response.success) {
          // Token invalid, clear auth
          await logout();
        } else if (response.data?.user) {
          // Update user data from server
          setUser(response.data.user);
          await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
        }
      }
    } catch (error) {
      console.error('Auth state check error:', error);
      // Clear invalid auth state
      await clearAuthData();
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string) {
    try {
      setIsLoading(true);
      
      const response = await authAPI.login(email, password);
      
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Login failed');
      }

      const { token, user: userData } = response.data;

      // Store auth data
      await Promise.all([
        AsyncStorage.setItem('authToken', token),
        AsyncStorage.setItem('user', JSON.stringify(userData)),
        api.setAuthToken(token),
      ]);

      setUser(userData);
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(error.message || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  }

  async function register(email: string, password: string, name: string) {
    try {
      setIsLoading(true);
      
      const response = await authAPI.register(email, password, name);
      
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Registration failed');
      }

      const { token, user: userData } = response.data;

      // Store auth data
      await Promise.all([
        AsyncStorage.setItem('authToken', token),
        AsyncStorage.setItem('user', JSON.stringify(userData)),
        api.setAuthToken(token),
      ]);

      setUser(userData);
    } catch (error: any) {
      console.error('Registration error:', error);
      throw new Error(error.message || 'Failed to register');
    } finally {
      setIsLoading(false);
    }
  }

  async function logout() {
    try {
      setIsLoading(true);
      
      // Call logout API
      await authAPI.logout();
      
      // Clear local auth data
      await clearAuthData();
    } catch (error) {
      console.error('Logout error:', error);
      // Clear local data even if API call fails
      await clearAuthData();
    } finally {
      setIsLoading(false);
    }
  }

  async function clearAuthData() {
    await Promise.all([
      AsyncStorage.removeItem('authToken'),
      AsyncStorage.removeItem('user'),
      api.setAuthToken(null),
    ]);
    setUser(null);
  }

  async function updateProfile(updates: Partial<User>) {
    try {
      setIsLoading(true);
      
      const response = await authAPI.updateProfile(updates);
      
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Profile update failed');
      }

      const updatedUser = response.data;
      
      // Update stored user
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (error: any) {
      console.error('Profile update error:', error);
      throw new Error(error.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  }

  async function refreshToken() {
    try {
      const response = await authAPI.refreshToken();
      
      if (!response.success || !response.data) {
        throw new Error('Token refresh failed');
      }

      const { token } = response.data;
      
      // Update stored token
      await Promise.all([
        AsyncStorage.setItem('authToken', token),
        api.setAuthToken(token),
      ]);
    } catch (error) {
      console.error('Token refresh error:', error);
      // If refresh fails, logout user
      await logout();
      throw error;
    }
  }

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
    refreshToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}