import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  Video,
  VideoResponse,
  VideoSearchParams,
  VIDEO_CATEGORIES,
} from '@/utils/videoModels';
import { youtubeService, MOCK_VIDEOS } from '@/services/youtubeService';
import { YOUTUBE_CONFIG } from '@/utils/constants';

// Define the API slice
export const youtubeApi = createApi({
  reducerPath: 'youtubeApi',
  baseQuery: fetchBaseQuery({
    baseUrl: YOUTUBE_CONFIG.API_BASE_URL,
  }),
  tagTypes: ['Video', 'Channel', 'Category'],
  endpoints: (builder) => ({
    // Fetch channel videos
    getChannelVideos: builder.query<VideoResponse, VideoSearchParams | undefined>({
      queryFn: async (params = {}) => {
        try {
          // In development, use mock data if no API key is configured
          if (!process.env.EXPO_PUBLIC_YOUTUBE_API_KEY || process.env.EXPO_PUBLIC_YOUTUBE_API_KEY === 'YOUR_YOUTUBE_API_KEY_HERE') {
            console.warn('YouTube API key not configured, using mock data');
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            let videos = [...MOCK_VIDEOS];
            
            // Apply category filter
            if (params.category && params.category !== 'all') {
              videos = videos.filter(video => video.category.id === params.category);
            }
            
            // Apply search query filter
            if (params.query) {
              const query = params.query.toLowerCase();
              videos = videos.filter(video => 
                video.title.toLowerCase().includes(query) ||
                video.description.toLowerCase().includes(query) ||
                video.tags?.some(tag => tag.toLowerCase().includes(query))
              );
            }
            
            return {
              data: {
                videos,
                totalResults: videos.length,
                resultsPerPage: videos.length,
              }
            };
          }
          
          const data = await youtubeService.fetchChannelVideos(params);
          return { data };
        } catch (error) {
          return {
            error: {
              status: 'FETCH_ERROR',
              error: error instanceof Error ? error.message : 'Failed to fetch videos',
            },
          };
        }
      },
      providesTags: (result) =>
        result
          ? [
              ...result.videos.map(({ id }) => ({ type: 'Video' as const, id })),
              { type: 'Video', id: 'LIST' },
            ]
          : [{ type: 'Video', id: 'LIST' }],
      // Cache for 5 minutes
      keepUnusedDataFor: YOUTUBE_CONFIG.CACHE_DURATION / 1000,
    }),

    // Search videos
    searchVideos: builder.query<VideoResponse, { query: string } & VideoSearchParams>({
      queryFn: async ({ query, ...params }) => {
        try {
          // In development, use mock data if no API key is configured
          if (!process.env.EXPO_PUBLIC_YOUTUBE_API_KEY || process.env.EXPO_PUBLIC_YOUTUBE_API_KEY === 'YOUR_YOUTUBE_API_KEY_HERE') {
            console.warn('YouTube API key not configured, using mock data for search');
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 800));
            
            let videos = [...MOCK_VIDEOS];
            
            // Apply search query filter
            const searchQuery = query.toLowerCase();
            videos = videos.filter(video => 
              video.title.toLowerCase().includes(searchQuery) ||
              video.description.toLowerCase().includes(searchQuery) ||
              video.tags?.some(tag => tag.toLowerCase().includes(searchQuery))
            );
            
            // Apply category filter
            if (params.category && params.category !== 'all') {
              videos = videos.filter(video => video.category.id === params.category);
            }
            
            return {
              data: {
                videos,
                totalResults: videos.length,
                resultsPerPage: videos.length,
              }
            };
          }
          
          const data = await youtubeService.searchVideos(query, params);
          return { data };
        } catch (error) {
          return {
            error: {
              status: 'FETCH_ERROR',
              error: error instanceof Error ? error.message : 'Failed to search videos',
            },
          };
        }
      },
      providesTags: (result) =>
        result
          ? [
              ...result.videos.map(({ id }) => ({ type: 'Video' as const, id })),
              { type: 'Video', id: 'SEARCH' },
            ]
          : [{ type: 'Video', id: 'SEARCH' }],
      // Cache search results for 2 minutes
      keepUnusedDataFor: 2 * 60,
    }),

    // Get video details
    getVideoDetails: builder.query<Video[], string[]>({
      queryFn: async (videoIds) => {
        try {
          // In development, use mock data if no API key is configured
          if (!process.env.EXPO_PUBLIC_YOUTUBE_API_KEY || process.env.EXPO_PUBLIC_YOUTUBE_API_KEY === 'YOUR_YOUTUBE_API_KEY_HERE') {
            console.warn('YouTube API key not configured, using mock data for video details');
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const videos = MOCK_VIDEOS.filter(video => videoIds.includes(video.id));
            return { data: videos };
          }
          
          const data = await youtubeService.getVideoDetails(videoIds);
          return { data };
        } catch (error) {
          return {
            error: {
              status: 'FETCH_ERROR',
              error: error instanceof Error ? error.message : 'Failed to fetch video details',
            },
          };
        }
      },
      providesTags: (result, error, videoIds) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Video' as const, id })),
              { type: 'Video', id: 'DETAILS' },
            ]
          : [{ type: 'Video', id: 'DETAILS' }],
    }),

    // Get video categories
    getVideoCategories: builder.query<typeof VIDEO_CATEGORIES, undefined>({
      queryFn: async () => {
        try {
          const data = await youtubeService.getVideoCategories();
          return { data };
        } catch (error) {
          return {
            error: {
              status: 'FETCH_ERROR',
              error: error instanceof Error ? error.message : 'Failed to fetch categories',
            },
          };
        }
      },
      providesTags: [{ type: 'Category', id: 'LIST' }],
      // Cache categories for 1 hour
      keepUnusedDataFor: 60 * 60,
    }),

    // Get channel info
    getChannelInfo: builder.query<any, string | undefined>({
      queryFn: async (channelId) => {
        try {
          // In development, return mock channel info
          if (!process.env.EXPO_PUBLIC_YOUTUBE_API_KEY || process.env.EXPO_PUBLIC_YOUTUBE_API_KEY === 'YOUR_YOUTUBE_API_KEY_HERE') {
            console.warn('YouTube API key not configured, using mock channel info');
            
            return {
              data: {
                id: 'UCKoinoniaGlobal',
                snippet: {
                  title: 'Koinonia Global',
                  description: 'Official YouTube channel of Koinonia Global church',
                  thumbnails: {
                    high: {
                      url: 'https://via.placeholder.com/800x800/E4405F/FFFFFF?text=KG',
                    },
                  },
                },
                statistics: {
                  subscriberCount: '125000',
                  videoCount: '450',
                  viewCount: '2500000',
                },
              }
            };
          }
          
          const data = await youtubeService.getChannelInfo(channelId);
          return { data };
        } catch (error) {
          return {
            error: {
              status: 'FETCH_ERROR',
              error: error instanceof Error ? error.message : 'Failed to fetch channel info',
            },
          };
        }
      },
      providesTags: [{ type: 'Channel', id: 'INFO' }],
      // Cache channel info for 1 hour
      keepUnusedDataFor: 60 * 60,
    }),
  }),
});

// Export hooks for usage in functional components
export const {
  useGetChannelVideosQuery,
  useSearchVideosQuery,
  useGetVideoDetailsQuery,
  useGetVideoCategoriesQuery,
  useGetChannelInfoQuery,
  useLazyGetChannelVideosQuery,
  useLazySearchVideosQuery,
} = youtubeApi;