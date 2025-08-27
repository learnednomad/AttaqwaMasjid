import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface NetworkContextType {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  connectionType: string;
  isSlowConnection: boolean;
  networkState: NetInfoState | null;
}

const NetworkContext = createContext<NetworkContextType | undefined>(undefined);

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [networkState, setNetworkState] = useState<NetInfoState | null>(null);
  const [showOfflineIndicator, setShowOfflineIndicator] = useState(false);

  useEffect(() => {
    // Subscribe to network state updates
    const unsubscribe = NetInfo.addEventListener(state => {
      setNetworkState(state);
      
      // Show/hide offline indicator
      if (!state.isConnected) {
        setShowOfflineIndicator(true);
      } else {
        // Delay hiding to avoid flashing
        setTimeout(() => setShowOfflineIndicator(false), 2000);
      }
    });

    // Get initial state
    NetInfo.fetch().then(state => {
      setNetworkState(state);
      setShowOfflineIndicator(!state.isConnected);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const isSlowConnection = networkState?.type === 'cellular' && 
    (networkState.details?.cellularGeneration === '2g' || 
     networkState.details?.cellularGeneration === '3g');

  const value: NetworkContextType = {
    isConnected: networkState?.isConnected ?? true,
    isInternetReachable: networkState?.isInternetReachable ?? null,
    connectionType: networkState?.type ?? 'unknown',
    isSlowConnection: !!isSlowConnection,
    networkState,
  };

  return (
    <NetworkContext.Provider value={value}>
      {children}
      {showOfflineIndicator && <OfflineIndicator />}
    </NetworkContext.Provider>
  );
}

function OfflineIndicator() {
  return (
    <View style={styles.offlineContainer}>
      <Ionicons name="cloud-offline" size={16} color="#FFFFFF" />
      <Text style={styles.offlineText}>No Internet Connection</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  offlineContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 30,
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 0,
    zIndex: 9999,
  },
  offlineText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 8,
  },
});

export function useNetwork() {
  const context = useContext(NetworkContext);
  if (context === undefined) {
    throw new Error('useNetwork must be used within a NetworkProvider');
  }
  return context;
}