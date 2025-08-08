import { offlineService } from './offlineService';
import { offlineVideoService } from './offlineVideoService';
import { offlinePrayerService } from './offlinePrayerService';
import { offlineDonationService } from './offlineDonationService';
import { userService } from './userService';

export interface OfflineSyncManagerInterface {
  performFullSync(): Promise<SyncResult>;
  performPartialSync(services: SyncService[]): Promise<SyncResult>;
  scheduleBackgroundSync(): void;
  cancelBackgroundSync(): void;
  getSyncStatus(): Promise<SyncStatus>;
  preloadCriticalData(): Promise<void>;
}

export interface SyncResult {
  success: boolean;
  syncedServices: SyncService[];
  failedServices: SyncService[];
  totalSynced: number;
  totalFailed: number;
  duration: number;
  errors: string[];
}

export interface SyncStatus {
  isOnline: boolean;
  lastSyncTime: Date | null;
  pendingActions: {
    prayers: number;
    donations: number;
    userUpdates: number;
  };
  cachedData: {
    videos: number;
    events: number;
    prayers: number;
  };
  syncInProgress: boolean;
}

export type SyncService = 'videos' | 'prayers' | 'donations' | 'user' | 'events';

class OfflineSyncManager implements OfflineSyncManagerInterface {
  private syncInProgress = false;
  private backgroundSyncInterval: NodeJS.Timeout | null = null;
  private readonly BACKGROUND_SYNC_INTERVAL = 5 * 60 * 1000; // 5 minutes

  async performFullSync(): Promise<SyncResult> {
    return this.performPartialSync(['videos', 'prayers', 'donations', 'user']);
  }

  async performPartialSync(services: SyncService[]): Promise<SyncResult> {
    if (this.syncInProgress) {
      throw new Error('Sync already in progress');
    }

    const startTime = Date.now();
    this.syncInProgress = true;

    const result: SyncResult = {
      success: false,
      syncedServices: [],
      failedServices: [],
      totalSynced: 0,
      totalFailed: 0,
      duration: 0,
      errors: [],
    };

    try {
      const isOnline = await offlineService.isOnline();
      
      if (!isOnline) {
        throw new Error('Device is offline - cannot perform sync');
      }

      console.log(`Starting sync for services: ${services.join(', ')}`);

      // Sync each service
      for (const service of services) {
        try {
          await this.syncService(service);
          result.syncedServices.push(service);
          result.totalSynced++;
          console.log(`✓ ${service} sync completed`);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          result.failedServices.push(service);
          result.totalFailed++;
          result.errors.push(`${service}: ${errorMessage}`);
          console.error(`✗ ${service} sync failed:`, error);
        }
      }

      // Update last sync time
      await offlineService.setLastOnlineTime(new Date());

      result.success = result.failedServices.length === 0;
      result.duration = Date.now() - startTime;

      console.log(`Sync completed in ${result.duration}ms: ${result.totalSynced} succeeded, ${result.totalFailed} failed`);

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown sync error';
      result.errors.push(errorMessage);
      result.duration = Date.now() - startTime;
      
      console.error('Sync failed:', error);
      return result;
    } finally {
      this.syncInProgress = false;
    }
  }

  scheduleBackgroundSync(): void {
    if (this.backgroundSyncInterval) {
      this.cancelBackgroundSync();
    }

    this.backgroundSyncInterval = setInterval(async () => {
      try {
        const isOnline = await offlineService.isOnline();
        
        if (isOnline && !this.syncInProgress) {
          console.log('Performing background sync...');
          await this.performPartialSync(['prayers', 'donations']);
        }
      } catch (error) {
        console.warn('Background sync failed:', error);
      }
    }, this.BACKGROUND_SYNC_INTERVAL);

    console.log('Background sync scheduled');
  }

  cancelBackgroundSync(): void {
    if (this.backgroundSyncInterval) {
      clearInterval(this.backgroundSyncInterval);
      this.backgroundSyncInterval = null;
      console.log('Background sync cancelled');
    }
  }

  async getSyncStatus(): Promise<SyncStatus> {
    try {
      const isOnline = await offlineService.isOnline();
      const lastOnlineTime = await offlineService.getLastOnlineTime();
      
      // Get pending actions
      const [prayerActions, donationActions, offlineActions] = await Promise.all([
        offlinePrayerService.getPendingPrayerRequests(),
        offlineDonationService.getPendingDonations(),
        offlineService.getOfflineActions(),
      ]);

      const userUpdateActions = offlineActions.filter(action => action.type === 'user_update');

      // Get cached data counts
      const [videoStats, prayerStats] = await Promise.all([
        offlineVideoService.getOfflineVideoStatus(),
        offlinePrayerService.getOfflinePrayerStats(),
      ]);

      return {
        isOnline,
        lastSyncTime: lastOnlineTime,
        pendingActions: {
          prayers: prayerActions.length,
          donations: donationActions.length,
          userUpdates: userUpdateActions.length,
        },
        cachedData: {
          videos: videoStats.totalCached,
          events: 0, // TODO: Implement when events service is ready
          prayers: prayerStats.totalCached,
        },
        syncInProgress: this.syncInProgress,
      };
    } catch (error) {
      console.error('Error getting sync status:', error);
      return {
        isOnline: false,
        lastSyncTime: null,
        pendingActions: { prayers: 0, donations: 0, userUpdates: 0 },
        cachedData: { videos: 0, events: 0, prayers: 0 },
        syncInProgress: false,
      };
    }
  }

  async preloadCriticalData(): Promise<void> {
    try {
      const isOnline = await offlineService.isOnline();
      
      if (!isOnline) {
        console.log('Cannot preload data: device is offline');
        return;
      }

      console.log('Preloading critical data for offline use...');

      // Preload videos for main categories
      const videoCategories = ['sermons', 'teachings', 'worship'];
      
      for (const category of videoCategories) {
        try {
          await offlineVideoService.preloadVideos(category);
          console.log(`✓ Preloaded ${category} videos`);
        } catch (error) {
          console.warn(`Failed to preload ${category} videos:`, error);
        }
      }

      console.log('Critical data preloading completed');
    } catch (error) {
      console.error('Error preloading critical data:', error);
      throw error;
    }
  }

  // Private helper methods
  private async syncService(service: SyncService): Promise<void> {
    switch (service) {
      case 'videos':
        await offlineVideoService.syncVideoData();
        break;
        
      case 'prayers':
        await offlinePrayerService.syncPrayerRequests();
        break;
        
      case 'donations':
        await offlineDonationService.syncDonations();
        break;
        
      case 'user':
        // Sync any pending user updates
        await offlineService.syncOfflineActions();
        break;
        
      case 'events':
        // TODO: Implement when events service is ready
        console.log('Events sync not yet implemented');
        break;
        
      default:
        throw new Error(`Unknown service: ${service}`);
    }
  }

  // Helper method to get comprehensive offline statistics
  async getOfflineStatistics(): Promise<{
    networkInfo: any;
    videoStats: any;
    prayerStats: any;
    donationStats: any;
    syncStatus: SyncStatus;
  }> {
    try {
      const [networkInfo, videoStats, prayerStats, donationStats, syncStatus] = await Promise.all([
        offlineService.getNetworkInfo(),
        offlineVideoService.getOfflineVideoStatus(),
        offlinePrayerService.getOfflinePrayerStats(),
        offlineDonationService.getOfflineDonationStats(),
        this.getSyncStatus(),
      ]);

      return {
        networkInfo,
        videoStats,
        prayerStats,
        donationStats,
        syncStatus,
      };
    } catch (error) {
      console.error('Error getting offline statistics:', error);
      throw error;
    }
  }

  // Helper method to handle network reconnection
  async handleNetworkReconnection(): Promise<void> {
    try {
      console.log('Network reconnected - performing sync...');
      
      // Perform a quick sync of critical services
      const result = await this.performPartialSync(['prayers', 'donations']);
      
      if (result.success) {
        console.log('Reconnection sync completed successfully');
      } else {
        console.warn('Reconnection sync completed with errors:', result.errors);
      }
    } catch (error) {
      console.error('Error handling network reconnection:', error);
    }
  }

  // Helper method to estimate sync time
  async estimateSyncTime(services: SyncService[]): Promise<number> {
    try {
      const syncStatus = await this.getSyncStatus();
      
      // Rough estimates based on pending actions (in milliseconds)
      const estimates = {
        videos: 5000, // 5 seconds for video sync
        prayers: syncStatus.pendingActions.prayers * 1000, // 1 second per prayer
        donations: syncStatus.pendingActions.donations * 2000, // 2 seconds per donation
        user: syncStatus.pendingActions.userUpdates * 500, // 0.5 seconds per user update
        events: 3000, // 3 seconds for events
      };

      return services.reduce((total, service) => total + (estimates[service] || 0), 0);
    } catch (error) {
      console.error('Error estimating sync time:', error);
      return 10000; // Default to 10 seconds
    }
  }
}

// Export singleton instance
export const offlineSyncManager = new OfflineSyncManager();