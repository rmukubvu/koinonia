import { useState, useEffect, useCallback } from 'react';
import { offlineService, OfflineAction } from '@/services/offlineService';
import { cacheService } from '@/services/cacheService';

export interface UseOfflineReturn {
  isOnline: boolean;
  isLoading: boolean;
  networkInfo: {
    connectionType: string;
    lastOnlineTime: Date | null;
    pendingActions: number;
  };
  cacheInfo: {
    videoCount: number;
    eventCount: number;
    prayerCount: number;
    totalSize: number;
    lastUpdated: Date | null;
  };
  addOfflineAction: (action: Omit<OfflineAction, 'id' | 'timestamp' | 'retryCount'>) => Promise<void>;
  syncOfflineActions: () => Promise<void>;
  clearCache: () => Promise<void>;
  refreshNetworkInfo: () => Promise<void>;
}

export const useOffline = (): UseOfflineReturn => {
  const [isOnline, setIsOnline] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [networkInfo, setNetworkInfo] = useState({
    connectionType: 'unknown',
    lastOnlineTime: null as Date | null,
    pendingActions: 0,
  });
  const [cacheInfo, setCacheInfo] = useState({
    videoCount: 0,
    eventCount: 0,
    prayerCount: 0,
    totalSize: 0,
    lastUpdated: null as Date | null,
  });

  // Initialize offline service and network monitoring
  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    const initialize = async () => {
      try {
        setIsLoading(true);
        
        // Get initial network state
        const initialOnlineState = await offlineService.isOnline();
        setIsOnline(initialOnlineState);
        
        // Get initial network info
        await refreshNetworkInfo();
        
        // Get initial cache info
        await refreshCacheInfo();
        
        // Subscribe to network changes
        unsubscribe = offlineService.subscribeToNetworkChanges((online) => {
          setIsOnline(online);
          
          // Refresh network info when status changes
          refreshNetworkInfo();
          
          if (online) {
            // Auto-sync when coming back online
            syncOfflineActions();
          }
        });
      } catch (error) {
        console.error('Error initializing offline service:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initialize();

    // Cleanup subscription on unmount
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const refreshNetworkInfo = useCallback(async () => {
    try {
      const info = await offlineService.getNetworkInfo();
      setNetworkInfo({
        connectionType: info.connectionType,
        lastOnlineTime: info.lastOnlineTime,
        pendingActions: info.pendingActions,
      });
    } catch (error) {
      console.error('Error refreshing network info:', error);
    }
  }, []);

  const refreshCacheInfo = useCallback(async () => {
    try {
      const info = await cacheService.getCacheInfo();
      setCacheInfo(info);
    } catch (error) {
      console.error('Error refreshing cache info:', error);
    }
  }, []);

  const addOfflineAction = useCallback(async (
    actionData: Omit<OfflineAction, 'id' | 'timestamp' | 'retryCount'>
  ) => {
    try {
      const action = offlineService.createOfflineAction(
        actionData.type,
        actionData.data,
        actionData.maxRetries
      );
      
      await offlineService.addOfflineAction(action);
      
      // Refresh network info to update pending actions count
      await refreshNetworkInfo();
      
      // If online, try to sync immediately
      if (isOnline) {
        await syncOfflineActions();
      }
    } catch (error) {
      console.error('Error adding offline action:', error);
      throw error;
    }
  }, [isOnline, refreshNetworkInfo]);

  const syncOfflineActions = useCallback(async () => {
    try {
      if (!isOnline) {
        console.log('Cannot sync offline actions: device is offline');
        return;
      }

      await offlineService.syncOfflineActions();
      
      // Refresh network info after sync
      await refreshNetworkInfo();
    } catch (error) {
      console.error('Error syncing offline actions:', error);
      throw error;
    }
  }, [isOnline, refreshNetworkInfo]);

  const clearCache = useCallback(async () => {
    try {
      await cacheService.clearAllCache();
      await refreshCacheInfo();
    } catch (error) {
      console.error('Error clearing cache:', error);
      throw error;
    }
  }, [refreshCacheInfo]);

  return {
    isOnline,
    isLoading,
    networkInfo,
    cacheInfo,
    addOfflineAction,
    syncOfflineActions,
    clearCache,
    refreshNetworkInfo,
  };
};