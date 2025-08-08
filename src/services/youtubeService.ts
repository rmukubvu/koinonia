import {
  Video,
  VideoResponse,
  VideoSearchParams,
  YouTubeAPIResponse,
  YouTubeChannelResponse,
  transformYouTubeVideo,
  VIDEO_CATEGORIES,
} from '@/utils/videoModels';
import { YOUTUBE_CHANNEL_ID, YOUTUBE_API_BASE_URL } from '@/utils/constants';

// YouTube API configuration
const YOUTUBE_API_KEY = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY || 'YOUR_YOUTUBE_API_KEY_HERE';
const DEFAULT_MAX_RESULTS = 20;

export interface YouTubeServiceInterface {
  fetchChannelVideos(params?: VideoSearchParams): Promise<VideoResponse>;
  searchVideos(query: string, params?: VideoSearchParams): Promise<VideoResponse>;
  getVideoDetails(videoIds: string[]): Promise<Video[]>;
  getChannelInfo(channelId?: string): Promise<any>;
  getVideoCategories(): Promise<typeof VIDEO_CATEGORIES>;
}

class YouTubeService implements YouTubeServiceInterface {
  private baseUrl = YOUTUBE_API_BASE_URL;
  private apiKey = YOUTUBE_API_KEY;
  private channelId = YOUTUBE_CHANNEL_ID;

  private async makeRequest<T>(endpoint: string, params: Record<string, string>): Promise<T> {
    const url = new URL(`${this.baseUrl}/${endpoint}`);
    
    // Add API key and common parameters
    url.searchParams.append('key', this.apiKey);
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        url.searchParams.append(key, value);
      }
    });

    try {
      const response = await fetch(url.toString());
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          `YouTube API Error: ${response.status} - ${errorData.error?.message || response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error('YouTube API request failed:', error);
      throw error;
    }
  }

  async fetchChannelVideos(params: VideoSearchParams = {}): Promise<VideoResponse> {
    try {
      const searchParams = {
        part: 'snippet',
        channelId: this.channelId,
        type: 'video',
        order: params.order || 'date',
        maxResults: (params.maxResults || DEFAULT_MAX_RESULTS).toString(),
        ...(params.pageToken && { pageToken: params.pageToken }),
        ...(params.publishedAfter && { publishedAfter: params.publishedAfter.toISOString() }),
        ...(params.publishedBefore && { publishedBefore: params.publishedBefore.toISOString() }),
      };

      const searchResponse = await this.makeRequest<YouTubeAPIResponse>('search', searchParams);
      
      // Get video IDs to fetch additional details
      const videoIds = searchResponse.items
        .map(item => typeof item.id === 'string' ? item.id : item.id.videoId)
        .filter(Boolean);

      if (videoIds.length === 0) {
        return {
          videos: [],
          nextPageToken: searchResponse.nextPageToken,
          prevPageToken: searchResponse.prevPageToken,
          totalResults: searchResponse.pageInfo.totalResults,
          resultsPerPage: searchResponse.pageInfo.resultsPerPage,
        };
      }

      // Fetch detailed video information
      const detailsResponse = await this.makeRequest<YouTubeAPIResponse>('videos', {
        part: 'snippet,contentDetails,statistics',
        id: videoIds.join(','),
      });

      // Transform and filter videos
      let videos = detailsResponse.items.map(transformYouTubeVideo);

      // Apply category filter if specified
      if (params.category && params.category !== 'all') {
        videos = videos.filter(video => video.category.id === params.category);
      }

      return {
        videos,
        nextPageToken: searchResponse.nextPageToken,
        prevPageToken: searchResponse.prevPageToken,
        totalResults: searchResponse.pageInfo.totalResults,
        resultsPerPage: searchResponse.pageInfo.resultsPerPage,
      };
    } catch (error) {
      console.error('Error fetching channel videos:', error);
      throw new Error('Failed to fetch videos. Please check your internet connection and try again.');
    }
  }

  async searchVideos(query: string, params: VideoSearchParams = {}): Promise<VideoResponse> {
    try {
      const searchParams = {
        part: 'snippet',
        channelId: this.channelId,
        type: 'video',
        q: query,
        order: params.order || 'relevance',
        maxResults: (params.maxResults || DEFAULT_MAX_RESULTS).toString(),
        ...(params.pageToken && { pageToken: params.pageToken }),
        ...(params.publishedAfter && { publishedAfter: params.publishedAfter.toISOString() }),
        ...(params.publishedBefore && { publishedBefore: params.publishedBefore.toISOString() }),
      };

      const searchResponse = await this.makeRequest<YouTubeAPIResponse>('search', searchParams);
      
      // Get video IDs to fetch additional details
      const videoIds = searchResponse.items
        .map(item => typeof item.id === 'string' ? item.id : item.id.videoId)
        .filter(Boolean);

      if (videoIds.length === 0) {
        return {
          videos: [],
          nextPageToken: searchResponse.nextPageToken,
          prevPageToken: searchResponse.prevPageToken,
          totalResults: searchResponse.pageInfo.totalResults,
          resultsPerPage: searchResponse.pageInfo.resultsPerPage,
        };
      }

      // Fetch detailed video information
      const detailsResponse = await this.makeRequest<YouTubeAPIResponse>('videos', {
        part: 'snippet,contentDetails,statistics',
        id: videoIds.join(','),
      });

      // Transform and filter videos
      let videos = detailsResponse.items.map(transformYouTubeVideo);

      // Apply category filter if specified
      if (params.category && params.category !== 'all') {
        videos = videos.filter(video => video.category.id === params.category);
      }

      return {
        videos,
        nextPageToken: searchResponse.nextPageToken,
        prevPageToken: searchResponse.prevPageToken,
        totalResults: searchResponse.pageInfo.totalResults,
        resultsPerPage: searchResponse.pageInfo.resultsPerPage,
      };
    } catch (error) {
      console.error('Error searching videos:', error);
      throw new Error('Failed to search videos. Please check your internet connection and try again.');
    }
  }

  async getVideoDetails(videoIds: string[]): Promise<Video[]> {
    try {
      if (videoIds.length === 0) return [];

      const response = await this.makeRequest<YouTubeAPIResponse>('videos', {
        part: 'snippet,contentDetails,statistics',
        id: videoIds.join(','),
      });

      return response.items.map(transformYouTubeVideo);
    } catch (error) {
      console.error('Error fetching video details:', error);
      throw new Error('Failed to fetch video details.');
    }
  }

  async getChannelInfo(channelId: string = this.channelId): Promise<any> {
    try {
      const response = await this.makeRequest<YouTubeChannelResponse>('channels', {
        part: 'snippet,statistics',
        id: channelId,
      });

      return response.items[0] || null;
    } catch (error) {
      console.error('Error fetching channel info:', error);
      throw new Error('Failed to fetch channel information.');
    }
  }

  async getVideoCategories(): Promise<typeof VIDEO_CATEGORIES> {
    // Return predefined categories for Koinonia Global
    return VIDEO_CATEGORIES;
  }

  // Helper method to get video thumbnail URL
  getVideoThumbnailUrl(videoId: string, quality: 'default' | 'medium' | 'high' | 'maxres' = 'high'): string {
    return `https://img.youtube.com/vi/${videoId}/${quality === 'maxres' ? 'maxresdefault' : quality === 'high' ? 'hqdefault' : quality === 'medium' ? 'mqdefault' : 'default'}.jpg`;
  }

  // Helper method to get video watch URL
  getVideoWatchUrl(videoId: string): string {
    return `https://www.youtube.com/watch?v=${videoId}`;
  }

  // Helper method to get video embed URL
  getVideoEmbedUrl(videoId: string): string {
    return `https://www.youtube.com/embed/${videoId}`;
  }
}

// Export singleton instance
export const youtubeService = new YouTubeService();

// Export mock data for development/testing
export const MOCK_VIDEOS: Video[] = [
  {
    id: 'mock-video-1',
    youtubeId: 'mock-video-1',
    title: 'Sunday Service - Faith That Moves Mountains',
    description: 'Join us for an inspiring Sunday service as we explore the power of faith and how it can move mountains in our lives.',
    thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    publishedAt: new Date('2024-01-15'),
    duration: '45:30',
    category: VIDEO_CATEGORIES.find(cat => cat.id === 'sermons') || VIDEO_CATEGORIES[0],
    viewCount: 15420,
    likeCount: 892,
    channelId: 'UCKoinoniaGlobal',
    channelTitle: 'Koinonia Global',
    tags: ['sermon', 'faith', 'sunday service', 'christian'],
  },
  {
    id: 'mock-video-2',
    youtubeId: 'mock-video-2',
    title: 'Bible Study - Understanding Grace',
    description: 'Deep dive into the concept of grace in the Bible and how it applies to our daily lives.',
    thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    publishedAt: new Date('2024-01-10'),
    duration: '32:15',
    category: VIDEO_CATEGORIES.find(cat => cat.id === 'teachings') || VIDEO_CATEGORIES[0],
    viewCount: 8750,
    likeCount: 456,
    channelId: 'UCKoinoniaGlobal',
    channelTitle: 'Koinonia Global',
    tags: ['bible study', 'grace', 'teaching', 'christian'],
  },
  {
    id: 'mock-video-3',
    youtubeId: 'mock-video-3',
    title: 'Worship Night - Praise and Adoration',
    description: 'Experience a powerful night of worship with beautiful praise and adoration songs.',
    thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    publishedAt: new Date('2024-01-08'),
    duration: '1:15:45',
    category: VIDEO_CATEGORIES.find(cat => cat.id === 'worship') || VIDEO_CATEGORIES[0],
    viewCount: 22100,
    likeCount: 1340,
    channelId: 'UCKoinoniaGlobal',
    channelTitle: 'Koinonia Global',
    tags: ['worship', 'praise', 'music', 'christian'],
  },
];