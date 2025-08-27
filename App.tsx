import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, ActivityIndicator, Alert, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import * as Font from 'expo-font';
import * as Notifications from 'expo-notifications';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ErrorUtils } from 'react-native';

// Providers
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { NetworkProvider } from '@/contexts/NetworkContext';

// Services
import { api } from '@/services/api';
import { prayerNotifications } from '@/services/notifications/PrayerNotificationService';
import { offlineStorage } from '@/services/offline/OfflineStorageService';

// Navigation
import { AppNavigator } from '@/navigation/AppNavigator';

// Error Boundary
import { ErrorBoundary } from '@/components/ErrorBoundary';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    mutations: {
      retry: 2,
    },
  },
});

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    async function prepare() {
      try {
        // Load fonts
        await Font.loadAsync({
          'Amiri-Regular': require('@/assets/fonts/Amiri-Regular.ttf'),
          'Amiri-Bold': require('@/assets/fonts/Amiri-Bold.ttf'),
          'Inter-Regular': require('@/assets/fonts/Inter-Regular.ttf'),
          'Inter-Medium': require('@/assets/fonts/Inter-Medium.ttf'),
          'Inter-SemiBold': require('@/assets/fonts/Inter-SemiBold.ttf'),
          'Inter-Bold': require('@/assets/fonts/Inter-Bold.ttf'),
        });

        // Initialize services
        await initializeServices();

        // Restore authentication state
        await restoreAuthState();

        // Mark as ready
        setIsReady(true);
      } catch (e: any) {
        console.error('App initialization error:', e);
        setInitError(e?.message || 'Failed to initialize app');
      } finally {
        // Hide splash screen
        await SplashScreen.hideAsync();
      }
    }

    prepare();
  }, []);

  async function initializeServices() {
    try {
      // Initialize offline storage
      await offlineStorage.initialize();
      console.log('Offline storage initialized');

      // Initialize prayer notifications
      await prayerNotifications.initialize();
      console.log('Prayer notifications initialized');

      // Set up global error handler
      setupGlobalErrorHandler();

      // Clean up old data periodically
      scheduleDataCleanup();
    } catch (error) {
      console.error('Service initialization error:', error);
      throw error;
    }
  }

  async function restoreAuthState() {
    try {
      // Check for stored auth token
      const token = await AsyncStorage.getItem('authToken');
      const user = await AsyncStorage.getItem('user');

      if (token && user) {
        // Set token in API client
        await api.setAuthToken(token);
        console.log('Auth state restored');
      }
    } catch (error) {
      console.error('Auth restoration error:', error);
      // Continue without auth - user will need to login
    }
  }

  function setupGlobalErrorHandler() {
    // Handle notification errors
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
      handleError: (notificationId: string, error: Error) => {
        console.error('Notification error:', error);
      },
    });

    // Global error handler for unhandled promises
    const originalHandler = ErrorUtils.getGlobalHandler();
    ErrorUtils.setGlobalHandler((error, isFatal) => {
      console.error('Global error:', error, 'Fatal:', isFatal);
      
      // Log to analytics/crash reporting service
      // analytics.logError(error, { fatal: isFatal });

      // Show user-friendly error for fatal errors
      if (isFatal) {
        Alert.alert(
          'Unexpected Error',
          'An error occurred. Please restart the app.',
          [{ text: 'OK' }]
        );
      }

      // Call original handler
      originalHandler?.(error, isFatal);
    });
  }

  function scheduleDataCleanup() {
    // Schedule cleanup every 24 hours
    setInterval(async () => {
      try {
        await offlineStorage.cleanupOldData(30); // Keep 30 days of data
        console.log('Data cleanup completed');
      } catch (error) {
        console.error('Data cleanup error:', error);
      }
    }, 24 * 60 * 60 * 1000); // 24 hours
  }

  if (initError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to initialize app</Text>
        <Text style={styles.errorDetail}>{initError}</Text>
      </View>
    );
  }

  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={styles.container}>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <NetworkProvider>
              <LanguageProvider>
                <ThemeProvider>
                  <AuthProvider>
                    <AppNavigator />
                    <StatusBar style="auto" />
                  </AuthProvider>
                </ThemeProvider>
              </LanguageProvider>
            </NetworkProvider>
          </QueryClientProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#DC2626',
    marginBottom: 10,
  },
  errorDetail: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});