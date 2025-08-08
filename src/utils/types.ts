// User Types
export interface User {
  id: string;
  name: string;
  phoneNumber: string;
  city: string;
  country: string;
  registrationDate: Date;
  preferences: UserPreferences;
}

export interface UserPreferences {
  notifications: boolean;
  theme: 'light' | 'dark';
  language: string;
}

// Video Types
export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: Date;
  duration: string;
  category: VideoCategory;
  viewCount: number;
  youtubeId: string;
}

export type VideoCategory = 'sermons' | 'teachings' | 'worship' | 'conferences' | 'testimonies';

// Event Types
export interface Event {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location: EventLocation;
  ticketTypes: TicketType[];
  imageUrl: string;
  category: EventCategory;
  maxAttendees?: number;
}

export interface EventLocation {
  name: string;
  address: string;
  city: string;
  country: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface TicketType {
  id: string;
  name: string;
  price: number;
  currency: string;
  available: number;
  description?: string;
}

export type EventCategory = 'conference' | 'service' | 'workshop' | 'fellowship' | 'outreach';

// Donation Types
export interface Donation {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  type: DonationType;
  paymentReference: string;
  status: PaymentStatus;
  createdAt: Date;
}

export type DonationType = 'tithe' | 'offering' | 'building' | 'conference';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

// Prayer Types
export interface PrayerRequest {
  id: string;
  userId: string;
  request: string;
  category: PrayerCategory;
  generatedPrayer?: string;
  scriptureReferences?: ScriptureReference[];
  createdAt: Date;
}

export type PrayerCategory = 'healing' | 'guidance' | 'thanksgiving' | 'protection' | 'provision';

export interface ScriptureReference {
  book: string;
  chapter: number;
  verse: string;
  text: string;
}

// Navigation Types
export type RootStackParamList = {
  Registration: undefined;
  MainTabs: undefined;
};

export type MainTabParamList = {
  Videos: undefined;
  Events: undefined;
  Giving: undefined;
  Prayer: undefined;
  Profile: undefined;
};

// API Response Types
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}