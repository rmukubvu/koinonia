import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { errorService } from '../services/errorService';

export interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean;
  type: string;
  isWifiEnabled?: boolean;
}

export const useNetworkStatus = () => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isConnected: true,
    isInternetReachable: true,
    type: 'unknown',
  });

  useEffect(() => {
    // Get initial network state
    NetInfo.fetch().then(state => {
      const status: NetworkStatus = {
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable ?? false,
        type: state.type,
        isWifiEnabled: state.isWifiEnabled,
      };
      
      setNetworkStatus(status);
      errorService.setNetworkStatus(status.isConnected && status.isInternetReachable);
    });

    // Subscribe to network state changes
    const unsubscribe = NetInfo.addEventListener(state => {
      const status: NetworkStatus = {
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable ?? false,
        type: state.type,
        isWifiEnabled: state.isWifiEnabled,
      };

      setNetworkStatus(status);
      
      // Update error service with network status
      const isOnline = status.isConnected && status.isInternetReachable;
      errorService.setNetworkStatus(isOnline);

      // Log network changes
      if (!isOnline) {
        errorService.logError('Network disconnected', {
          type: 'network_change',
          networkType: state.type,
          isConnected: state.isConnected,
          isInternetReachable: state.isInternetReachable,
        });
      } else {
        console.log('Network reconnected:', state.type);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return {
    ...networkStatus,
    isOnline: networkStatus.isConnected && networkStatus.isInternetReachable,
  };
};