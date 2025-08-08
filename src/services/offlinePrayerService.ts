import { PrayerRequest, PrayerResponse, PrayerCategory } from '@/utils/prayerModels';
import { offlineService, OfflineAction } from './offlineService';
import { cacheService } from './cacheService';
import { prayerService } from './prayerService';
import { storageService } from './storage';

export interface OfflinePrayerServiceInterface {
  submitPrayerRequest(request: Omit<PrayerRequest, 'id' | 'timestamp'>): Promise<PrayerResponse | null>;
  getPrayerHistory(): Promise<PrayerRequest[]>;
  syncPrayerRequests(): Promise<void>;
  getPendingPrayerRequests(): Promise<OfflineAction[]>;
  clearPrayerHistory(): Promise<void>;
}

interface QueuedPrayerRequest extends Omit<PrayerRequest, 'id' | 'timestamp'> {
  queuedAt: Date;
  retryCount: number;
}

class OfflinePrayerService implements OfflinePrayerServiceInterface {
  private readonly STORAGE_KEY = '@offline_prayer_requests';

  async submitPrayerRequest(
    request: Omit<PrayerRequest, 'id' | 'timestamp'>
  ): Promise<PrayerResponse | null> {
    const isOnline = await offlineService.isOnline();
    
    if (isOnline) {
      try {
        // Try to submit online
        const response = await prayerService.submitPrayerRequest({
          ...request,
          id: `temp_${Date.now()}`,
          timestamp: new Date().toISOString(),
        });
        
        // Cache the prayer request and response
        await this.cachePrayerRequest({
          ...request,
          id: response.id,
          timestamp: response.timestamp,
        });
        
        return response;
      } catch (error) {
        console.warn('Failed to submit prayer request online, queuing for later:', error);
        // Queue for offline submission
        await this.queuePrayerRequest(request);
        return null;
      }
    } else {
      // Offline: queue the request
      await this.queuePrayerRequest(request);
      return null;
    }
  }

  async getPrayerHistory(): Promise<PrayerRequest[]> {
    try {
      // Get cached prayer requests
      const cachedPrayers = await cacheService.getCachedPrayerRequests();
      
      // Get queued prayer requests
      const queuedPrayers = await this.getQueuedPrayerRequests();
      
      // Combine and sort by timestamp
      const allPrayers = [
        ...cachedPrayers,
        ...queuedPrayers.map(queued => ({
          id: `queued_${Date.now()}_${Math.random()}`,
          category: queued.category,
          request: queued.request,
          timestamp: queued.queuedAt.toISOString(),
          isAnonymous: queued.isAnonymous,
          userName: queued.userName,
          userLocation: queued.userLocation,
        })),
      ];
      
      // Sort by timestamp (newest first)
      allPrayers.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      
      return allPrayers;
    } catch (error) {
      console.error('Error getting prayer history:', error);
      return [];
    }
  }

  async syncPrayerRequests(): Promise<void> {
    const isOnline = await offlineService.isOnline();
    
    if (!isOnline) {
      console.log('Cannot sync prayer requests: device is offline');
      return;
    }

    try {
      console.log('Syncing prayer requests...');
      
      const queuedRequests = await this.getQueuedPrayerRequests();
      
      if (queuedRequests.length === 0) {
        console.log('No queued prayer requests to sync');
        return;
      }

      let syncedCount = 0;
      let failedCount = 0;

      for (const queuedRequest of queuedRequests) {
        try {
          // Submit the queued request
          const response = await prayerService.submitPrayerRequest({
            category: queuedRequest.category,
            request: queuedRequest.request,
            isAnonymous: queuedRequest.isAnonymous,
            userName: queuedRequest.userName,
            userLocation: queuedRequest.userLocation,
            timestamp: new Date().toISOString(),
          });
          
          // Cache the successful response
          await this.cachePrayerRequest({
            id: response.id,
            category: queuedRequest.category,
            request: queuedRequest.request,
            timestamp: response.timestamp,
            isAnonymous: queuedRequest.isAnonymous,
            userName: queuedRequest.userName,
            userLocation: queuedRequest.userLocation,
          });
          
          // Remove from queue
          await this.removeQueuedPrayerRequest(queuedRequest);
          
          syncedCount++;
          console.log(`Synced prayer request: ${queuedRequest.request.substring(0, 50)}...`);
        } catch (error) {
          console.warn(`Failed to sync prayer request:`, error);
          
          // Increment retry count
          queuedRequest.retryCount++;
          
          if (queuedRequest.retryCount >= 3) {
            // Remove after max retries
            await this.removeQueuedPrayerRequest(queuedRequest);
            console.warn('Removed prayer request after max retries');
          } else {
            // Update retry count
            await this.updateQueuedPrayerRequest(queuedRequest);
          }
          
          failedCount++;
        }
      }
      
      console.log(`Prayer sync completed: ${syncedCount} synced, ${failedCount} failed`);
    } catch (error) {
      console.error('Error syncing prayer requests:', error);
      throw error;
    }
  }

  async getPendingPrayerRequests(): Promise<OfflineAction[]> {
    try {
      const queuedRequests = await this.getQueuedPrayerRequests();
      
      return queuedRequests.map(request => ({
        id: `prayer_${request.queuedAt.getTime()}`,
        type: 'prayer_request' as const,
        data: request,
        timestamp: request.queuedAt,
        retryCount: request.retryCount,
        maxRetries: 3,
      }));
    } catch (error) {
      console.error('Error getting pending prayer requests:', error);
      return [];
    }
  }

  async clearPrayerHistory(): Promise<void> {
    try {
      await Promise.all([
        cacheService.clearPrayerCache(),
        this.clearQueuedPrayerRequests(),
      ]);
      
      console.log('Prayer history cleared');
    } catch (error) {
      console.error('Error clearing prayer history:', error);
      throw error;
    }
  }

  // Private helper methods
  private async queuePrayerRequest(
    request: Omit<PrayerRequest, 'id' | 'timestamp'>
  ): Promise<void> {
    try {
      const queuedRequests = await this.getQueuedPrayerRequests();
      
      const queuedRequest: QueuedPrayerRequest = {
        ...request,
        queuedAt: new Date(),
        retryCount: 0,
      };
      
      queuedRequests.push(queuedRequest);
      
      await storageService.setItem(this.STORAGE_KEY, queuedRequests);
      
      console.log('Prayer request queued for offline submission');
    } catch (error) {
      console.error('Error queuing prayer request:', error);
      throw error;
    }
  }

  private async getQueuedPrayerRequests(): Promise<QueuedPrayerRequest[]> {
    try {
      const queuedRequests = await storageService.getItem<QueuedPrayerRequest[]>(this.STORAGE_KEY);
      
      if (!queuedRequests) {
        return [];
      }
      
      // Parse dates
      return queuedRequests.map(request => ({
        ...request,
        queuedAt: new Date(request.queuedAt),
      }));
    } catch (error) {
      console.error('Error getting queued prayer requests:', error);
      return [];
    }
  }

  private async removeQueuedPrayerRequest(requestToRemove: QueuedPrayerRequest): Promise<void> {
    try {
      const queuedRequests = await this.getQueuedPrayerRequests();
      
      const filteredRequests = queuedRequests.filter(
        request => request.queuedAt.getTime() !== requestToRemove.queuedAt.getTime()
      );
      
      await storageService.setItem(this.STORAGE_KEY, filteredRequests);
    } catch (error) {
      console.error('Error removing queued prayer request:', error);
      throw error;
    }
  }

  private async updateQueuedPrayerRequest(updatedRequest: QueuedPrayerRequest): Promise<void> {
    try {
      const queuedRequests = await this.getQueuedPrayerRequests();
      
      const updatedRequests = queuedRequests.map(request =>
        request.queuedAt.getTime() === updatedRequest.queuedAt.getTime()
          ? updatedRequest
          : request
      );
      
      await storageService.setItem(this.STORAGE_KEY, updatedRequests);
    } catch (error) {
      console.error('Error updating queued prayer request:', error);
      throw error;
    }
  }

  private async clearQueuedPrayerRequests(): Promise<void> {
    try {
      await storageService.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing queued prayer requests:', error);
      throw error;
    }
  }

  private async cachePrayerRequest(request: PrayerRequest): Promise<void> {
    try {
      const cachedRequests = await cacheService.getCachedPrayerRequests();
      cachedRequests.push(request);
      
      // Keep only the last 100 prayer requests
      const limitedRequests = cachedRequests.slice(-100);
      
      await cacheService.cachePrayerRequests(limitedRequests);
    } catch (error) {
      console.error('Error caching prayer request:', error);
    }
  }

  // Helper method to get offline prayer statistics
  async getOfflinePrayerStats(): Promise<{
    totalCached: number;
    totalQueued: number;
    categoryCounts: Record<string, number>;
    lastSyncTime: Date | null;
  }> {
    try {
      const cachedRequests = await cacheService.getCachedPrayerRequests();
      const queuedRequests = await this.getQueuedPrayerRequests();
      const cacheInfo = await cacheService.getCacheInfo();
      
      // Count by category
      const categoryCounts: Record<string, number> = {};
      
      [...cachedRequests, ...queuedRequests].forEach(request => {
        const category = request.category || 'general';
        categoryCounts[category] = (categoryCounts[category] || 0) + 1;
      });
      
      return {
        totalCached: cachedRequests.length,
        totalQueued: queuedRequests.length,
        categoryCounts,
        lastSyncTime: cacheInfo.lastUpdated,
      };
    } catch (error) {
      console.error('Error getting offline prayer stats:', error);
      return {
        totalCached: 0,
        totalQueued: 0,
        categoryCounts: {},
        lastSyncTime: null,
      };
    }
  }
}

// Export singleton instance
export const offlinePrayerService = new OfflinePrayerService();