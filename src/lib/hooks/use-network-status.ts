import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';

export interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  type: string | null;
  details: any;
  isWifiEnabled?: boolean;
}

/**
 * Hook to monitor network connectivity status
 * Provides real-time network state for offline-first features
 */
export const useNetworkStatus = () => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isConnected: true, // Assume connected initially
    isInternetReachable: null,
    type: null,
    details: null,
  });

  useEffect(() => {
    // Get initial network state
    NetInfo.fetch().then((state: NetInfoState) => {
      setNetworkStatus({
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable,
        type: state.type,
        details: state.details,
        isWifiEnabled: state.isWifiEnabled,
      });
    });

    // Subscribe to network state updates
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      setNetworkStatus({
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable,
        type: state.type,
        details: state.details,
        isWifiEnabled: state.isWifiEnabled,
      });
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return {
    ...networkStatus,
    isOffline: !networkStatus.isConnected,
    isOnline: networkStatus.isConnected,
  };
};

/**
 * Hook for offline-aware data fetching
 * Provides strategies for handling offline scenarios
 */
export const useOfflineAwareData = <T>(
  onlineData: T | undefined,
  isLoading: boolean,
  error: Error | null,
  cacheKey: string
) => {
  const [cachedData, setCachedData] = useState<T | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { isOffline } = useNetworkStatus();

  useEffect(() => {
    // Save data to cache when online data is available
    if (onlineData && !isLoading && !error) {
      setCachedData(onlineData);
      setLastUpdated(new Date());
      // TODO: Save to persistent storage (MMKV)
    }
  }, [onlineData, isLoading, error]);

  useEffect(() => {
    // Load cached data on mount
    // TODO: Load from persistent storage (MMKV)
  }, [cacheKey]);

  return {
    data: onlineData || cachedData,
    isOffline,
    isStale: isOffline && !!cachedData,
    lastUpdated,
    isLoading: isLoading && !cachedData, // Don't show loading if we have cached data
    error: isOffline ? null : error, // Don't show network errors when offline
  };
};
