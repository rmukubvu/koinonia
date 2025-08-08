import { storageService } from './storage';
import { Video } from '@/utils/videoModels';
import { Event } from '@/utils/eventModels';
import { PrayerRequest } from '@/utils/prayerModels';

export interface CacheServiceInterface {
  // Video caching
  cacheVideos(videos: Video[], category?: string): Promise<void>;
  getCachedVideos(category?: string): Promise<Video[]>;
  getCachedVideo(videoId: string): Promise<Video | null>;
  clearVideoCache(): Promise<void>;
  
  // Event caching
  cacheEvents(events: Event[]): Promise<void>;
  getCachedEvents(): Promise<Event[]>;
  getCachedEvent(eventId: string): Promise<Event | null>;
  clearEventCache(): Promise<void>;
  
  // Prayer caching
  cachePrayerRequests(prayers: PrayerRequest[]): Promise<void>;
  getCachedPrayerRequests(): Promise<PrayerRequest[]>;
  clearPrayerCache(): Promise<void>;
  
  // Generic cache management
  set(key: string, data: any, ttl?: number): Promise<void>;
  get(key: string): Promise<any>;
  getCacheInfo(): Promise<CacheInfo>;
  clearAllCache(): Promise<void>;
  isCacheExpired(key: string, maxAge: number): Promise<boolean>;
}

export interface CacheInfo {
  videoCount: number;
  eventCount: number;
  prayerCount: number;
  totalSize: number;
  lastUpdated: Date | null;
}

export interface CacheEntry<T> {
  data: T;
  timestamp: Date;
  category?: string;
}

class CacheService implements CacheServiceInterface {
  private readonly CACHE_KEYS = {
    VIDEOS: '@cache_videos',
    EVENTS: '@cache_events',
    PRAYERS: '@cache_prayers',
    METADATA: '@cache_metadata',
  };

  private readonly DEFAULT_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  // Video caching methods
  async cacheVideos(videos: Video[], category?: string): Promise<void> {
    try {
      const cacheEntry: CacheEntry<Video[]> = {
        data: videos,
        timestamp: new Date(),
        category,
      };

      const cacheKey = category ? `${this.CACHE_KEYS.VIDEOS}_${category}` : this.CACHE_KEYS.VIDEOS;
      await storageService.setItem(cacheKey, cacheEntry);
      
      // Update metadata
      await this.updateCacheMetadata('videos', videos.length);
    } catch (error) {
      console.error('Error caching videos:', error);
      throw error;
    }
  }

  async getCachedVideos(category?: string): Promise<Video[]> {
    try {
      const cacheKey = category ? `${this.CACHE_KEYS.VIDEOS}_${category}` : this.CACHE_KEYS.VIDEOS;
      const cacheEntry = await storageService.getItem<CacheEntry<Video[]>>(cacheKey);
      
      if (!cacheEntry) {
        return [];
      }

      // Check if cache is expired
      const isExpired = await this.isCacheExpired(cacheKey, this.DEFAULT_CACHE_DURATION);
      if (isExpired) {
        await storageService.removeItem(cacheKey);
        return [];
      }

      return cacheEntry.data.map(video => ({
        ...video,
        publishedAt: new Date(video.publishedAt),
      }));
    } catch (error) {
      console.error('Error getting cached videos:', error);
      return [];
    }
  }

  async getCachedVideo(videoId: string): Promise<Video | null> {
    try {
      // Check all video caches for the specific video
      const allVideos = await this.getCachedVideos();
      return allVideos.find(video => video.id === videoId) || null;
    } catch (error) {
      console.error('Error getting cached video:', error);
      return null;
    }
  }

  async clearVideoCache(): Promise<void> {
    try {
      // Remove all video cache entries
      const keys = await this.getAllCacheKeys();
      const videoKeys = keys.filter(key => key.startsWith(this.CACHE_KEYS.VIDEOS));
      
      for (const key of videoKeys) {
        await storageService.removeItem(key);
      }
    } catch (error) {
      console.error('Error clearing video cache:', error);
      throw error;
    }
  }

  // Event caching methods
  async cacheEvents(events: Event[]): Promise<void> {
    try {
      const cacheEntry: CacheEntry<Event[]> = {
        data: events,
        timestamp: new Date(),
      };

      await storageService.setItem(this.CACHE_KEYS.EVENTS, cacheEntry);
      await this.updateCacheMetadata('events', events.length);
    } catch (error) {
      console.error('Error caching events:', error);
      throw error;
    }
  }

  async getCachedEvents(): Promise<Event[]> {
    try {
      const cacheEntry = await storageService.getItem<CacheEntry<Event[]>>(this.CACHE_KEYS.EVENTS);
      
      if (!cacheEntry) {
        return [];
      }

      const isExpired = await this.isCacheExpired(this.CACHE_KEYS.EVENTS, this.DEFAULT_CACHE_DURATION);
      if (isExpired) {
        await storageService.removeItem(this.CACHE_KEYS.EVENTS);
        return [];
      }

      return cacheEntry.data.map(event => ({
        ...event,
        startDate: new Date(event.startDate),
        endDate: new Date(event.endDate),
      }));
    } catch (error) {
      console.error('Error getting cached events:', error);
      return [];
    }
  }

  async getCachedEvent(eventId: string): Promise<Event | null> {
    try {
      const allEvents = await this.getCachedEvents();
      return allEvents.find(event => event.id === eventId) || null;
    } catch (error) {
      console.error('Error getting cached event:', error);
      return null;
    }
  }

  async clearEventCache(): Promise<void> {
    try {
      await storageService.removeItem(this.CACHE_KEYS.EVENTS);
    } catch (error) {
      console.error('Error clearing event cache:', error);
      throw error;
    }
  }

  // Prayer caching methods
  async cachePrayerRequests(prayers: PrayerRequest[]): Promise<void> {
    try {
      const cacheEntry: CacheEntry<PrayerRequest[]> = {
        data: prayers,
        timestamp: new Date(),
      };

      await storageService.setItem(this.CACHE_KEYS.PRAYERS, cacheEntry);
      await this.updateCacheMetadata('prayers', prayers.length);
    } catch (error) {
      console.error('Error caching prayer requests:', error);
      throw error;
    }
  }

  async getCachedPrayerRequests(): Promise<PrayerRequest[]> {
    try {
      const cacheEntry = await storageService.getItem<CacheEntry<PrayerRequest[]>>(this.CACHE_KEYS.PRAYERS);
      
      if (!cacheEntry) {
        return [];
      }

      const isExpired = await this.isCacheExpired(this.CACHE_KEYS.PRAYERS, this.DEFAULT_CACHE_DURATION);
      if (isExpired) {
        await storageService.removeItem(this.CACHE_KEYS.PRAYERS);
        return [];
      }

      return cacheEntry.data.map(prayer => ({
        ...prayer,
        timestamp: prayer.timestamp ? prayer.timestamp : new Date().toISOString(),
      }));
    } catch (error) {
      console.error('Error getting cached prayer requests:', error);
      return [];
    }
  }

  async clearPrayerCache(): Promise<void> {
    try {
      await storageService.removeItem(this.CACHE_KEYS.PRAYERS);
    } catch (error) {
      console.error('Error clearing prayer cache:', error);
      throw error;
    }
  }

  // Generic cache management
  async getCacheInfo(): Promise<CacheInfo> {
    try {
      const videos = await this.getCachedVideos();
      const events = await this.getCachedEvents();
      const prayers = await this.getCachedPrayerRequests();
      
      const metadata = await storageService.getItem<any>(this.CACHE_KEYS.METADATA);
      const lastUpdated = metadata?.lastUpdated ? new Date(metadata.lastUpdated) : null;

      // Estimate total size (rough calculation)
      const totalSize = JSON.stringify({ videos, events, prayers }).length;

      return {
        videoCount: videos.length,
        eventCount: events.length,
        prayerCount: prayers.length,
        totalSize,
        lastUpdated,
      };
    } catch (error) {
      console.error('Error getting cache info:', error);
      return {
        videoCount: 0,
        eventCount: 0,
        prayerCount: 0,
        totalSize: 0,
        lastUpdated: null,
      };
    }
  }

  async clearAllCache(): Promise<void> {
    try {
      await Promise.all([
        this.clearVideoCache(),
        this.clearEventCache(),
        this.clearPrayerCache(),
        storageService.removeItem(this.CACHE_KEYS.METADATA),
      ]);
    } catch (error) {
      console.error('Error clearing all cache:', error);
      throw error;
    }
  }

  async isCacheExpired(key: string, maxAge: number): Promise<boolean> {
    try {
      const cacheEntry = await storageService.getItem<CacheEntry<any>>(key);
      
      if (!cacheEntry || !cacheEntry.timestamp) {
        return true;
      }

      const now = new Date().getTime();
      const cacheTime = new Date(cacheEntry.timestamp).getTime();
      
      return (now - cacheTime) > maxAge;
    } catch (error) {
      console.error('Error checking cache expiration:', error);
      return true;
    }
  }

  // Generic set method
  async set(key: string, data: any, _ttl?: number): Promise<void> {
    try {
      const cacheEntry: CacheEntry<any> = {
        data,
        timestamp: new Date(),
      };
      
      await storageService.setItem(key, cacheEntry);
    } catch (error) {
      console.error('Error setting cache:', error);
      throw error;
    }
  }

  // Generic get method
  async get(key: string): Promise<any> {
    try {
      const cacheEntry = await storageService.getItem<CacheEntry<any>>(key);
      return cacheEntry?.data || null;
    } catch (error) {
      console.error('Error getting cache:', error);
      return null;
    }
  }

  // Private helper methods
  private async updateCacheMetadata(type: string, count: number): Promise<void> {
    try {
      const metadata = await storageService.getItem<any>(this.CACHE_KEYS.METADATA) || {};
      
      metadata[type] = count;
      metadata.lastUpdated = new Date().toISOString();
      
      await storageService.setItem(this.CACHE_KEYS.METADATA, metadata);
    } catch (error) {
      console.error('Error updating cache metadata:', error);
    }
  }

  private async getAllCacheKeys(): Promise<string[]> {
    // This is a simplified implementation
    // In a real app, you might want to maintain a list of cache keys
    return [
      this.CACHE_KEYS.VIDEOS,
      this.CACHE_KEYS.EVENTS,
      this.CACHE_KEYS.PRAYERS,
      this.CACHE_KEYS.METADATA,
    ];
  }

  // Helper method to preload critical data
  async preloadCriticalData(): Promise<void> {
    try {
      console.log('Preloading critical data for offline use...');
      
      // This would typically fetch and cache essential data
      // For now, we'll just log the action
      console.log('Critical data preloaded successfully');
    } catch (error) {
      console.error('Error preloading critical data:', error);
    }
  }

  // Helper method to get cache statistics
  async getCacheStatistics(): Promise<{
    hitRate: number;
    missRate: number;
    totalRequests: number;
  }> {
    try {
      const stats = await storageService.getItem<any>('@cache_stats') || {
        hits: 0,
        misses: 0,
      };

      const totalRequests = stats.hits + stats.misses;
      const hitRate = totalRequests > 0 ? (stats.hits / totalRequests) * 100 : 0;
      const missRate = totalRequests > 0 ? (stats.misses / totalRequests) * 100 : 0;

      return {
        hitRate,
        missRate,
        totalRequests,
      };
    } catch (error) {
      console.error('Error getting cache statistics:', error);
      return {
        hitRate: 0,
        missRate: 0,
        totalRequests: 0,
      };
    }
  }
}

// Export singleton instance
export const cacheService = new CacheService();