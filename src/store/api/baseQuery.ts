import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { offlineService } from '@/services/offlineService';
import { cacheService } from '@/services/cacheService';
import { errorService } from '@/services/errorService';

// Enhanced base query with offline support
export const createOfflineBaseQuery = (baseUrl: string): BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> => {
  const baseQuery = fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers) => {
      // Add common headers
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  });

  return async (args, api, extraOptions) => {
    // Check if online
    const isOnline = await offlineService.isOnline();
    
    if (!isOnline) {
      // Try to serve from cache when offline
      const cacheKey = typeof args === 'string' ? args : args.url;
      console.log(`Offline: Attempting to serve ${cacheKey} from cache`);
      
      // For now, let the query fail and RTK Query will use cached data
      // In a more sophisticated implementation, you could return cached data here
      return {
        error: {
          status: 'FETCH_ERROR',
          error: 'Device is offline',
        } as FetchBaseQueryError,
      };
    }

    // Online: proceed with normal request
    try {
      const result = await baseQuery(args, api, extraOptions);
      
      // Handle API errors
      if (result.error) {
        const endpoint = typeof args === 'string' ? args : args.url;
        
        // Log the error with context
        errorService.logError(
          new Error(`API Error: ${result.error.status}`),
          {
            endpoint,
            method: typeof args === 'object' ? args.method : 'GET',
            status: result.error.status,
            type: 'api_error',
          }
        );
      }
      
      // Cache successful responses
      if (result.data) {
        const cacheKey = typeof args === 'string' ? args : args.url;
        await cacheService.set(cacheKey, result.data, 5 * 60 * 1000); // 5 minutes
        console.log('Cached successful response for:', cacheKey);
      }
      
      return result;
    } catch (error) {
      const endpoint = typeof args === 'string' ? args : args.url;
      
      // Log network errors
      errorService.logError(error as Error, {
        endpoint,
        type: 'network_error',
      });
      
      console.error('Base query error:', error);
      
      return {
        error: {
          status: 'FETCH_ERROR',
          error: 'Network request failed',
        } as FetchBaseQueryError,
      };
    }
  };
};

// Retry configuration for failed requests
export const retryCondition = (error: FetchBaseQueryError) => {
  // Don't retry on client errors (4xx)
  if (typeof error.status === 'number' && error.status >= 400 && error.status < 500) {
    return false;
  }
  
  // Retry on network errors
  if (error.status === 'FETCH_ERROR') return true;
  
  // Retry on server errors (5xx)
  if (typeof error.status === 'number' && error.status >= 500) return true;
  
  // Retry on timeout errors
  if (error.status === 'TIMEOUT_ERROR') return true;
  
  return false;
};

// Cache tags for better cache invalidation
export const providesVideoTags = (result: any) => {
  if (result?.videos) {
    return [
      { type: 'Video' as const, id: 'LIST' },
      ...result.videos.map((video: any) => ({ type: 'Video' as const, id: video.id })),
    ];
  }
  return [{ type: 'Video' as const, id: 'LIST' }];
};

export const providesEventTags = (result: any) => {
  if (result?.events) {
    return [
      { type: 'Event' as const, id: 'LIST' },
      ...result.events.map((event: any) => ({ type: 'Event' as const, id: event.id })),
    ];
  }
  return [{ type: 'Event' as const, id: 'LIST' }];
};

// Common cache configuration
export const CACHE_CONFIG = {
  // Keep unused data for 5 minutes
  keepUnusedDataFor: 5 * 60,
  
  // Refetch on mount if data is older than 2 minutes
  refetchOnMountOrArgChange: 2 * 60,
  
  // Refetch on focus if data is older than 1 minute
  refetchOnFocus: true,
  
  // Refetch on reconnect
  refetchOnReconnect: true,
};