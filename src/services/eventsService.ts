import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Event, 
  EventsResponse, 
  EventRegistration, 
  EventRegistrationRequest, 
  EventRegistrationResponse,
  MOCK_EVENTS 
} from '@/utils/eventModels';
import { notificationScheduler } from './notificationScheduler';
import { notificationService } from './notificationService';

// Storage keys
const EVENTS_CACHE_KEY = 'events_cache';
const EVENT_REGISTRATIONS_KEY = 'event_registrations';
const EVENTS_CACHE_TIMESTAMP_KEY = 'events_cache_timestamp';

// Cache duration (5 minutes)
const CACHE_DURATION = 5 * 60 * 1000;

export interface EventsFilter {
  category?: string;
  status?: 'upcoming' | 'ongoing' | 'past' | 'all';
  search?: string;
  location?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface EventsPagination {
  page: number;
  limit: number;
  cursor?: string;
}

class EventsService {
  private apiBaseUrl = 'https://api.koinoniaglobal.com/events'; // Replace with actual API URL
  private useOfflineMode = true; // Set to false when API is available

  /**
   * Get events with filtering and pagination
   */
  async getEvents(
    filter: EventsFilter = {},
    pagination: EventsPagination = { page: 1, limit: 20 }
  ): Promise<EventsResponse> {
    try {
      if (this.useOfflineMode) {
        return this.getEventsOffline(filter, pagination);
      }

      // TODO: Implement actual API call when backend is ready
      const response = await fetch(`${this.apiBaseUrl}?${this.buildQueryString(filter, pagination)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Cache the response
      await this.cacheEvents(data.events);
      
      return data;
    } catch (error) {
      console.error('Error fetching events:', error);
      
      // Fallback to cached data
      const cachedEvents = await this.getCachedEvents();
      return this.filterAndPaginateEvents(cachedEvents, filter, pagination);
    }
  }

  /**
   * Get a single event by ID
   */
  async getEventById(eventId: string): Promise<Event | null> {
    try {
      if (this.useOfflineMode) {
        return this.getEventByIdOffline(eventId);
      }

      const response = await fetch(`${this.apiBaseUrl}/${eventId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching event:', error);
      
      // Fallback to cached data
      const cachedEvents = await this.getCachedEvents();
      return cachedEvents.find(event => event.id === eventId) || null;
    }
  }

  /**
   * Register for an event
   */
  async registerForEvent(
    registrationData: EventRegistrationRequest
  ): Promise<EventRegistrationResponse> {
    try {
      if (this.useOfflineMode) {
        return this.registerForEventOffline(registrationData);
      }

      const response = await fetch(`${this.apiBaseUrl}/${registrationData.eventId}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      // Cache the registration
      await this.cacheRegistration(result.registration);
      
      return result;
    } catch (error) {
      console.error('Error registering for event:', error);
      throw error;
    }
  }

  /**
   * Get user's event registrations
   */
  async getUserRegistrations(): Promise<EventRegistration[]> {
    try {
      const registrationsJson = await AsyncStorage.getItem(EVENT_REGISTRATIONS_KEY);
      return registrationsJson ? JSON.parse(registrationsJson) : [];
    } catch (error) {
      console.error('Error getting user registrations:', error);
      return [];
    }
  }

  /**
   * Cancel event registration
   */
  async cancelRegistration(registrationId: string): Promise<boolean> {
    try {
      if (this.useOfflineMode) {
        return this.cancelRegistrationOffline(registrationId);
      }

      const response = await fetch(`${this.apiBaseUrl}/registrations/${registrationId}/cancel`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Update cached registration
      await this.updateCachedRegistrationStatus(registrationId, 'cancelled');
      
      return true;
    } catch (error) {
      console.error('Error cancelling registration:', error);
      return false;
    }
  }

  /**
   * Search events
   */
  async searchEvents(query: string, category?: string): Promise<Event[]> {
    const filter: EventsFilter = {
      search: query,
      category: category !== 'all' ? category : undefined,
    };

    const response = await this.getEvents(filter);
    return response.events;
  }

  // Private methods for offline functionality

  private async getEventsOffline(
    filter: EventsFilter,
    pagination: EventsPagination
  ): Promise<EventsResponse> {
    // Use mock data for offline mode
    let events = [...MOCK_EVENTS];
    
    // Add some additional mock events for testing
    const additionalEvents = this.generateMockEvents(10);
    events = [...events, ...additionalEvents];

    return this.filterAndPaginateEvents(events, filter, pagination);
  }

  private async getEventByIdOffline(eventId: string): Promise<Event | null> {
    const events = [...MOCK_EVENTS, ...this.generateMockEvents(10)];
    return events.find(event => event.id === eventId) || null;
  }

  private async registerForEventOffline(
    registrationData: EventRegistrationRequest
  ): Promise<EventRegistrationResponse> {
    const registration: EventRegistration = {
      id: `reg_${Date.now()}`,
      eventId: registrationData.eventId,
      userId: 'current_user', // Replace with actual user ID
      attendeeName: registrationData.attendeeName,
      attendeeEmail: registrationData.attendeeEmail,
      attendeePhone: registrationData.attendeePhone,
      registrationDate: new Date(),
      status: 'confirmed',
      ticketNumber: `TKT${Date.now()}`,
      additionalInfo: registrationData.additionalInfo,
    };

    await this.cacheRegistration(registration);

    // Schedule event reminder notifications
    try {
      const event = await this.getEventById(registrationData.eventId);
      if (event) {
        await notificationScheduler.scheduleEventReminders(event);
      }
    } catch (error) {
      console.error('Failed to schedule event reminders:', error);
      // Don't throw error as this is not critical
    }

    // Show success notification
    notificationService.showSuccess(
      `Registration confirmed! Your ticket number is ${registration.ticketNumber}`,
      'Event Registration'
    );

    return {
      registration,
      confirmationMessage: `Thank you ${registrationData.attendeeName}! Your registration has been confirmed. Your ticket number is ${registration.ticketNumber}.`,
    };
  }

  private async cancelRegistrationOffline(registrationId: string): Promise<boolean> {
    try {
      await this.updateCachedRegistrationStatus(registrationId, 'cancelled');
      return true;
    } catch (error) {
      console.error('Error cancelling registration offline:', error);
      return false;
    }
  }

  private filterAndPaginateEvents(
    events: Event[],
    filter: EventsFilter,
    pagination: EventsPagination
  ): EventsResponse {
    let filteredEvents = [...events];

    // Apply filters
    if (filter.category && filter.category !== 'all') {
      filteredEvents = filteredEvents.filter(event => event.category.id === filter.category);
    }

    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      filteredEvents = filteredEvents.filter(event =>
        event.title.toLowerCase().includes(searchLower) ||
        event.description.toLowerCase().includes(searchLower) ||
        event.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    if (filter.status) {
      const now = new Date();
      filteredEvents = filteredEvents.filter(event => {
        const startDate = new Date(event.startDate);
        const endDate = new Date(event.endDate);

        switch (filter.status) {
          case 'upcoming':
            return startDate > now;
          case 'ongoing':
            return startDate <= now && endDate >= now;
          case 'past':
            return endDate < now;
          default:
            return true;
        }
      });
    }

    if (filter.dateRange) {
      filteredEvents = filteredEvents.filter(event => {
        const eventStart = new Date(event.startDate);
        return eventStart >= filter.dateRange!.start && eventStart <= filter.dateRange!.end;
      });
    }

    // Sort by start date (upcoming first)
    filteredEvents.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    // Apply pagination
    const startIndex = (pagination.page - 1) * pagination.limit;
    const endIndex = startIndex + pagination.limit;
    const paginatedEvents = filteredEvents.slice(startIndex, endIndex);

    return {
      events: paginatedEvents,
      totalCount: filteredEvents.length,
      hasMore: endIndex < filteredEvents.length,
      nextCursor: endIndex < filteredEvents.length ? endIndex.toString() : undefined,
    };
  }

  private generateMockEvents(count: number): Event[] {
    const events: Event[] = [];
    const categories = ['worship', 'conference', 'workshop', 'youth', 'community', 'prayer'];
    
    for (let i = 0; i < count; i++) {
      const categoryId = categories[Math.floor(Math.random() * categories.length)];
      const daysFromNow = Math.floor(Math.random() * 60) + 1; // 1-60 days from now
      
      events.push({
        id: `mock_${i + 3}`,
        title: `Mock Event ${i + 3}`,
        description: `This is a mock event for testing purposes. Event number ${i + 3}.`,
        shortDescription: `Mock event ${i + 3} for testing`,
        category: { id: categoryId, name: categoryId, description: '', color: '#E4405F', icon: '📅' },
        location: {
          id: `location_${i}`,
          name: `Venue ${i + 1}`,
          address: `${i + 1} Mock Street`,
          city: 'Lagos',
          country: 'Nigeria',
          isVirtual: Math.random() > 0.7,
          capacity: Math.floor(Math.random() * 500) + 50,
        },
        startDate: new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        isPublic: true,
        isFree: Math.random() > 0.3,
        maxAttendees: Math.floor(Math.random() * 200) + 50,
        currentAttendees: Math.floor(Math.random() * 100),
        registrationRequired: Math.random() > 0.3,
        tags: [categoryId, 'mock', 'test'],
        organizer: {
          name: 'Koinonia Global',
          email: 'events@koinoniaglobal.com',
        },
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'published',
      });
    }
    
    return events;
  }

  private buildQueryString(filter: EventsFilter, pagination: EventsPagination): string {
    const params = new URLSearchParams();
    
    if (filter.category) params.append('category', filter.category);
    if (filter.status) params.append('status', filter.status);
    if (filter.search) params.append('search', filter.search);
    if (filter.location) params.append('location', filter.location);
    
    params.append('page', pagination.page.toString());
    params.append('limit', pagination.limit.toString());
    
    if (pagination.cursor) params.append('cursor', pagination.cursor);
    
    return params.toString();
  }

  private async cacheEvents(events: Event[]): Promise<void> {
    try {
      await AsyncStorage.setItem(EVENTS_CACHE_KEY, JSON.stringify(events));
      await AsyncStorage.setItem(EVENTS_CACHE_TIMESTAMP_KEY, Date.now().toString());
    } catch (error) {
      console.error('Error caching events:', error);
    }
  }

  private async getCachedEvents(): Promise<Event[]> {
    try {
      const cachedEventsJson = await AsyncStorage.getItem(EVENTS_CACHE_KEY);
      const cacheTimestamp = await AsyncStorage.getItem(EVENTS_CACHE_TIMESTAMP_KEY);
      
      if (!cachedEventsJson || !cacheTimestamp) {
        return MOCK_EVENTS;
      }
      
      const cacheAge = Date.now() - parseInt(cacheTimestamp);
      if (cacheAge > CACHE_DURATION) {
        return MOCK_EVENTS;
      }
      
      return JSON.parse(cachedEventsJson);
    } catch (error) {
      console.error('Error getting cached events:', error);
      return MOCK_EVENTS;
    }
  }

  private async cacheRegistration(registration: EventRegistration): Promise<void> {
    try {
      const existingRegistrations = await this.getUserRegistrations();
      const updatedRegistrations = [...existingRegistrations, registration];
      await AsyncStorage.setItem(EVENT_REGISTRATIONS_KEY, JSON.stringify(updatedRegistrations));
    } catch (error) {
      console.error('Error caching registration:', error);
    }
  }

  private async updateCachedRegistrationStatus(
    registrationId: string,
    status: EventRegistration['status']
  ): Promise<void> {
    try {
      const registrations = await this.getUserRegistrations();
      const updatedRegistrations = registrations.map(reg =>
        reg.id === registrationId ? { ...reg, status } : reg
      );
      await AsyncStorage.setItem(EVENT_REGISTRATIONS_KEY, JSON.stringify(updatedRegistrations));
    } catch (error) {
      console.error('Error updating cached registration status:', error);
    }
  }

  /**
   * Clear all cached data
   */
  async clearCache(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        EVENTS_CACHE_KEY,
        EVENTS_CACHE_TIMESTAMP_KEY,
        EVENT_REGISTRATIONS_KEY,
      ]);
    } catch (error) {
      console.error('Error clearing events cache:', error);
    }
  }
}

export const eventsService = new EventsService();
