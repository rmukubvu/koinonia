export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: Date;
  duration: string;
  category: VideoCategory;
  viewCount: number;
  likeCount?: number;
  youtubeId: string;
  channelId: string;
  channelTitle: string;
  tags?: string[];
}

export interface VideoCategory {
  id: string;
  name: string;
  color: string;
}

export interface VideoSearchParams {
  query?: string;
  category?: string;
  maxResults?: number;
  pageToken?: string;
  publishedAfter?: Date;
  publishedBefore?: Date;
  order?: 'date' | 'relevance' | 'viewCount' | 'rating';
}

export interface VideoResponse {
  videos: Video[];
  nextPageToken?: string;
  prevPageToken?: string;
  totalResults: number;
  resultsPerPage: number;
}

export interface YouTubeAPIResponse {
  kind: string;
  etag: string;
  nextPageToken?: string;
  prevPageToken?: string;
  pageInfo: {
    totalResults: number;
    resultsPerPage: number;
  };
  items: YouTubeVideoItem[];
}

export interface YouTubeVideoItem {
  kind: string;
  etag: string;
  id: string | { videoId: string };
  snippet: {
    publishedAt: string;
    channelId: string;
    title: string;
    description: string;
    thumbnails: {
      default: YouTubeThumbnail;
      medium: YouTubeThumbnail;
      high: YouTubeThumbnail;
      standard?: YouTubeThumbnail;
      maxres?: YouTubeThumbnail;
    };
    channelTitle: string;
    tags?: string[];
    categoryId: string;
    liveBroadcastContent: string;
    localized: {
      title: string;
      description: string;
    };
  };
  contentDetails?: {
    duration: string;
    dimension: string;
    definition: string;
    caption: string;
    licensedContent: boolean;
    projection: string;
  };
  statistics?: {
    viewCount: string;
    likeCount: string;
    dislikeCount: string;
    favoriteCount: string;
    commentCount: string;
  };
}

export interface YouTubeThumbnail {
  url: string;
  width: number;
  height: number;
}

export interface YouTubeChannelResponse {
  kind: string;
  etag: string;
  pageInfo: {
    totalResults: number;
    resultsPerPage: number;
  };
  items: YouTubeChannelItem[];
}

export interface YouTubeChannelItem {
  kind: string;
  etag: string;
  id: string;
  snippet: {
    title: string;
    description: string;
    customUrl: string;
    publishedAt: string;
    thumbnails: {
      default: YouTubeThumbnail;
      medium: YouTubeThumbnail;
      high: YouTubeThumbnail;
    };
    localized: {
      title: string;
      description: string;
    };
    country: string;
  };
  statistics: {
    viewCount: string;
    subscriberCount: string;
    hiddenSubscriberCount: boolean;
    videoCount: string;
  };
}

// Predefined video categories for Koinonia Global
export const VIDEO_CATEGORIES: VideoCategory[] = [
  { id: 'all', name: 'All Videos', color: '#E4405F' },
  { id: 'sermons', name: 'Sermons', color: '#833AB4' },
  { id: 'teachings', name: 'Teachings', color: '#F77737' },
  { id: 'worship', name: 'Worship', color: '#00C851' },
  { id: 'conferences', name: 'Conferences', color: '#FF8800' },
  { id: 'testimonies', name: 'Testimonies', color: '#007BFF' },
  { id: 'prayers', name: 'Prayers', color: '#6F42C1' },
];

// Helper functions
export const getVideoCategory = (title: string, description: string, tags?: string[]): VideoCategory => {
  const content = `${title} ${description} ${tags?.join(' ') || ''}`.toLowerCase();
  
  if (content.includes('sermon') || content.includes('preaching')) {
    return VIDEO_CATEGORIES.find(cat => cat.id === 'sermons') || VIDEO_CATEGORIES[0];
  }
  
  if (content.includes('teaching') || content.includes('bible study')) {
    return VIDEO_CATEGORIES.find(cat => cat.id === 'teachings') || VIDEO_CATEGORIES[0];
  }
  
  if (content.includes('worship') || content.includes('praise') || content.includes('song')) {
    return VIDEO_CATEGORIES.find(cat => cat.id === 'worship') || VIDEO_CATEGORIES[0];
  }
  
  if (content.includes('conference') || content.includes('summit') || content.includes('convention')) {
    return VIDEO_CATEGORIES.find(cat => cat.id === 'conferences') || VIDEO_CATEGORIES[0];
  }
  
  if (content.includes('testimony') || content.includes('testimonial')) {
    return VIDEO_CATEGORIES.find(cat => cat.id === 'testimonies') || VIDEO_CATEGORIES[0];
  }
  
  if (content.includes('prayer') || content.includes('intercession')) {
    return VIDEO_CATEGORIES.find(cat => cat.id === 'prayers') || VIDEO_CATEGORIES[0];
  }
  
  return VIDEO_CATEGORIES[0]; // Default to 'All Videos'
};

export const formatDuration = (isoDuration: string): string => {
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '0:00';
  
  const hours = parseInt(match[1] || '0');
  const minutes = parseInt(match[2] || '0');
  const seconds = parseInt(match[3] || '0');
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const formatViewCount = (count: number): string => {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M views`;
  }
  
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K views`;
  }
  
  return `${count} views`;
};

export const transformYouTubeVideo = (item: YouTubeVideoItem): Video => {
  const videoId = typeof item.id === 'string' ? item.id : item.id.videoId;
  
  return {
    id: videoId,
    youtubeId: videoId,
    title: item.snippet.title,
    description: item.snippet.description,
    thumbnailUrl: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium.url,
    publishedAt: new Date(item.snippet.publishedAt),
    duration: item.contentDetails ? formatDuration(item.contentDetails.duration) : '0:00',
    category: getVideoCategory(item.snippet.title, item.snippet.description, item.snippet.tags),
    viewCount: item.statistics ? parseInt(item.statistics.viewCount) : 0,
    likeCount: item.statistics ? parseInt(item.statistics.likeCount) : undefined,
    channelId: item.snippet.channelId,
    channelTitle: item.snippet.channelTitle,
    tags: item.snippet.tags,
  };
};