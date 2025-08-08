import { Video, VideoSearchParams, VideoResponse } from '@/utils/videoModels';
import { cacheService } from './cacheService';
import { offlineService } from './offlineService';
import { youtubeService } from './youtubeService';

export interface OfflineVideoServiceInterface {
  getVideos(params?: VideoSearchParams): Promise<VideoResponse>;
  searchVideos(query: string, params?: VideoSearchParams): Promise<VideoResponse>;
  getVideoDetails(videoId: string): Promise<Video | null>;
  syncVideoData(): Promise<void>;
  preloadVideos(category?: string): Promise<void>;
}

class OfflineVideoService implements OfflineVideoServiceInterface {
  async getVideos(params: VideoSearchParams = {}): Promise<VideoResponse> {
    const isOnline = await offlineService.isOnline();
    
    if (isOnline) {
      try {
        // Try to fetch fresh data from API
        const response = await youtubeService.fetchChannelVideos(params);
        
        // Cache the fresh data
        await cacheService.cacheVideos(response.videos, params.category);
        
        return response;
      } catch (error) {
        console.warn('Failed to fetch videos from API, falling back to cache:', error);
        // Fall back to cached data if API fails
        return this.getCachedVideos(params);
      }
    } else {
      // Offline: serve from cache
      return this.getCachedVideos(params);
    }
  }

  async searchVideos(query: string, params: VideoSearchParams = {}): Promise<VideoResponse> {
    const isOnline = await offlineService.isOnline();
    
    if (isOnline) {
      try {
        // Try to search online
        const response = await youtubeService.searchVideos(query, params);
        
        // Cache search results
        await cacheService.cacheVideos(response.videos, `search_${query}`);
        
        return response;
      } catch (error) {
        console.warn('Failed to search videos online, falling back to cached search:', error);
        // Fall back to cached search
        return this.searchCachedVideos(query, params);
      }
    } else {
      // Offline: search cached data
      return this.searchCachedVideos(query, params);
    }
  }

  async getVideoDetails(videoId: string): Promise<Video | null> {
    const isOnline = await offlineService.isOnline();
    
    if (isOnline) {
      try {
        // Try to get fresh details from API
        const videos = await youtubeService.getVideoDetails([videoId]);
        const video = videos[0] || null;
        
        if (video) {
          // Cache the video details
          await cacheService.cacheVideos([video]);
        }
        
        return video;
      } catch (error) {
        console.warn('Failed to fetch video details from API, falling back to cache:', error);
        // Fall back to cached data
        return cacheService.getCachedVideo(videoId);
      }
    } else {
      // Offline: serve from cache
      return cacheService.getCachedVideo(videoId);
    }
  }

  async syncVideoData(): Promise<void> {
    const isOnline = await offlineService.isOnline();
    
    if (!isOnline) {
      console.log('Cannot sync video data: device is offline');
      return;
    }

    try {
      console.log('Syncing video data...');
      
      // Refresh cached videos with fresh data
      const categories = ['all', 'sermons', 'teachings', 'worship', 'conferences'];
      
      for (const category of categories) {
        try {
          const response = await youtubeService.fetchChannelVideos({ 
            category: category === 'all' ? undefined : category,
            maxResults: 20 
          });
          
          await cacheService.cacheVideos(response.videos, category);
          console.log(`Synced ${response.videos.length} videos for category: ${category}`);
        } catch (error) {
          console.warn(`Failed to sync videos for category ${category}:`, error);
        }
      }
      
      console.log('Video data sync completed');
    } catch (error) {
      console.error('Error syncing video data:', error);
      throw error;
    }
  }

  async preloadVideos(category?: string): Promise<void> {
    const isOnline = await offlineService.isOnline();
    
    if (!isOnline) {
      console.log('Cannot preload videos: device is offline');
      return;
    }

    try {
      console.log(`Preloading videos${category ? ` for category: ${category}` : ''}...`);
      
      const response = await youtubeService.fetchChannelVideos({
        category,
        maxResults: 50, // Preload more videos for offline use
      });
      
      await cacheService.cacheVideos(response.videos, category);
      
      console.log(`Preloaded ${response.videos.length} videos`);
    } catch (error) {
      console.error('Error preloading videos:', error);
      throw error;
    }
  }

  // Private helper methods
  private async getCachedVideos(params: VideoSearchParams = {}): Promise<VideoResponse> {
    try {
      const cachedVideos = await cacheService.getCachedVideos(params.category);
      
      // Apply additional filters if needed
      let filteredVideos = cachedVideos;
      
      if (params.query) {
        const query = params.query.toLowerCase();
        filteredVideos = cachedVideos.filter(video =>
          video.title.toLowerCase().includes(query) ||
          video.description.toLowerCase().includes(query) ||
          video.tags?.some(tag => tag.toLowerCase().includes(query))
        );
      }
      
      // Apply sorting
      if (params.order === 'date') {
        filteredVideos.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
      } else if (params.order === 'viewCount') {
        filteredVideos.sort((a, b) => b.viewCount - a.viewCount);
      }
      
      // Apply pagination
      const maxResults = params.maxResults || 20;
      const paginatedVideos = filteredVideos.slice(0, maxResults);
      
      return {
        videos: paginatedVideos,
        totalResults: filteredVideos.length,
        resultsPerPage: paginatedVideos.length,
        // Note: pagination tokens not available for cached data
      };
    } catch (error) {
      console.error('Error getting cached videos:', error);
      return {
        videos: [],
        totalResults: 0,
        resultsPerPage: 0,
      };
    }
  }

  private async searchCachedVideos(query: string, params: VideoSearchParams = {}): Promise<VideoResponse> {
    try {
      // Search across all cached videos
      const allCachedVideos = await cacheService.getCachedVideos();
      
      const searchQuery = query.toLowerCase();
      const searchResults = allCachedVideos.filter(video =>
        video.title.toLowerCase().includes(searchQuery) ||
        video.description.toLowerCase().includes(searchQuery) ||
        video.tags?.some(tag => tag.toLowerCase().includes(searchQuery))
      );
      
      // Apply category filter if specified
      let filteredResults = searchResults;
      if (params.category && params.category !== 'all') {
        filteredResults = searchResults.filter(video => video.category.id === params.category);
      }
      
      // Apply sorting
      if (params.order === 'relevance') {
        // Simple relevance scoring based on title match
        filteredResults.sort((a, b) => {
          const aScore = a.title.toLowerCase().includes(searchQuery) ? 2 : 1;
          const bScore = b.title.toLowerCase().includes(searchQuery) ? 2 : 1;
          return bScore - aScore;
        });
      } else if (params.order === 'date') {
        filteredResults.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
      } else if (params.order === 'viewCount') {
        filteredResults.sort((a, b) => b.viewCount - a.viewCount);
      }
      
      // Apply pagination
      const maxResults = params.maxResults || 20;
      const paginatedResults = filteredResults.slice(0, maxResults);
      
      return {
        videos: paginatedResults,
        totalResults: filteredResults.length,
        resultsPerPage: paginatedResults.length,
      };
    } catch (error) {
      console.error('Error searching cached videos:', error);
      return {
        videos: [],
        totalResults: 0,
        resultsPerPage: 0,
      };
    }
  }

  // Helper method to get offline status for videos
  async getOfflineVideoStatus(): Promise<{
    totalCached: number;
    categoryCounts: Record<string, number>;
    lastSyncTime: Date | null;
  }> {
    try {
      const cacheInfo = await cacheService.getCacheInfo();
      
      // Get category-specific counts
      const categories = ['all', 'sermons', 'teachings', 'worship', 'conferences'];
      const categoryCounts: Record<string, number> = {};
      
      for (const category of categories) {
        const videos = await cacheService.getCachedVideos(category);
        categoryCounts[category] = videos.length;
      }
      
      return {
        totalCached: cacheInfo.videoCount,
        categoryCounts,
        lastSyncTime: cacheInfo.lastUpdated,
      };
    } catch (error) {
      console.error('Error getting offline video status:', error);
      return {
        totalCached: 0,
        categoryCounts: {},
        lastSyncTime: null,
      };
    }
  }
}

// Export singleton instance
export const offlineVideoService = new OfflineVideoService();