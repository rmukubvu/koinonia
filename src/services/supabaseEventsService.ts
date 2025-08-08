import { supabase } from './supabase';
import { Event, EventRegistration, EventRegistrationRequest, EventRegistrationResponse } from '../utils/eventModels';
import { notificationService } from './notificationService';
import { notificationScheduler } from './notificationScheduler';
import { KOINONIA_SAMPLE_EVENTS, convertToSupabaseEvent } from '../data/sampleEvents';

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
}

export interface EventsResponse {
  events: Event[];
  totalCount: number;
  hasMore: boolean;
  currentPage: number;
}

class SupabaseEventsService {
  /**
   * Get events with filtering and pagination
   */
  async getEvents(
    filter: EventsFilter = {},
    pagination: EventsPagination = { page: 1, limit: 20 }
  ): Promise<EventsResponse> {
    try {
      let query = supabase
        .from('events')
        .select('*', { count: 'exact' });

      // Apply filters
      if (filter.category && filter.category !== 'all') {
        query = query.eq('category', filter.category);
      }

      if (filter.search) {
        query = query.or(`title.ilike.%${filter.search}%,description.ilike.%${filter.search}%`);
      }

      if (filter.location) {
        query = query.ilike('location', `%${filter.location}%`);
      }

      if (filter.status && filter.status !== 'all') {
        const now = new Date().toISOString();
        
        switch (filter.status) {
          case 'upcoming':
            query = query.gt('start_date', now);
            break;
          case 'ongoing':
            query = query.lte('start_date', now).gte('end_date', now);
            break;
          case 'past':
            query = query.lt('end_date', now);
            break;
        }
      }

      if (filter.dateRange) {
        query = query
          .gte('start_date', filter.dateRange.start.toISOString())
          .lte('end_date', filter.dateRange.end.toISOString());
      }

      // Apply pagination
      const from = (pagination.page - 1) * pagination.limit;
      const to = from + pagination.limit - 1;

      query = query
        .range(from, to)
        .order('start_date', { ascending: true });

      const { data, error, count } = await query;

      if (error) {
        throw new Error(`Failed to fetch events: ${error.message}`);
      }

      const events = data?.map(this.mapSupabaseEventToEvent) || [];
      const totalCount = count || 0;
      const hasMore = totalCount > pagination.page * pagination.limit;

      return {
        events,
        totalCount,
        hasMore,
        currentPage: pagination.page,
      };
    } catch (error) {
      console.error('Error fetching events:', error);
      throw error;
    }
  }

  /**
   * Get single event by ID
   */
  async getEventById(eventId: string): Promise<Event | null> {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Event not found
        }
        throw new Error(`Failed to fetch event: ${error.message}`);
      }

      return this.mapSupabaseEventToEvent(data);
    } catch (error) {
      console.error('Error fetching event:', error);
      throw error;
    }
  }

  /**
   * Register for an event
   */
  async registerForEvent(registrationData: EventRegistrationRequest): Promise<EventRegistrationResponse> {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User must be signed in to register for events');
      }

      // Check if event exists and has capacity
      const event = await this.getEventById(registrationData.eventId);
      if (!event) {
        throw new Error('Event not found');
      }

      if (event.maxAttendees && event.currentAttendees >= event.maxAttendees) {
        throw new Error('Event is full');
      }

      // Check if user is already registered
      const { data: existingRegistration } = await supabase
        .from('event_registrations')
        .select('id')
        .eq('event_id', registrationData.eventId)
        .eq('user_id', user.id)
        .eq('status', 'confirmed')
        .single();

      if (existingRegistration) {
        throw new Error('You are already registered for this event');
      }

      // Generate ticket number
      const ticketNumber = `TKT${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

      // Create registration
      const { data: registration, error: registrationError } = await supabase
        .from('event_registrations')
        .insert({
          event_id: registrationData.eventId,
          user_id: user.id,
          attendee_name: registrationData.attendeeName,
          attendee_email: registrationData.attendeeEmail,
          attendee_phone: registrationData.attendeePhone,
          additional_info: registrationData.additionalInfo,
          ticket_number: ticketNumber,
          status: 'confirmed',
        })
        .select()
        .single();

      if (registrationError) {
        throw new Error(`Registration failed: ${registrationError.message}`);
      }

      // Update event attendee count
      const { error: updateError } = await supabase
        .from('events')
        .update({
          current_attendees: event.currentAttendees + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', registrationData.eventId);

      if (updateError) {
        console.error('Failed to update attendee count:', updateError);
        // Don't throw error as registration was successful
      }

      // Schedule event reminder notifications
      try {
        await notificationScheduler.scheduleEventReminders(event);
      } catch (error) {
        console.error('Failed to schedule event reminders:', error);
        // Don't throw error as registration was successful
      }

      // Show success notification
      notificationService.showSuccess(
        `Registration confirmed! Your ticket number is ${ticketNumber}`,
        'Event Registration'
      );

      const mappedRegistration: EventRegistration = {
        id: registration.id,
        eventId: registration.event_id,
        userId: registration.user_id,
        attendeeName: registration.attendee_name,
        attendeeEmail: registration.attendee_email,
        attendeePhone: registration.attendee_phone,
        additionalInfo: registration.additional_info,
        status: registration.status as 'confirmed' | 'cancelled' | 'waitlist',
        ticketNumber: registration.ticket_number,
        registrationDate: new Date(registration.created_at),
      };

      return {
        registration: mappedRegistration,
        confirmationMessage: `Thank you ${registrationData.attendeeName}! Your registration has been confirmed. Your ticket number is ${ticketNumber}.`,
      };
    } catch (error) {
      console.error('Error registering for event:', error);
      throw error;
    }
  }

  /**
   * Cancel event registration
   */
  async cancelRegistration(registrationId: string): Promise<boolean> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User must be signed in to cancel registration');
      }

      // Get registration details
      const { data: registration, error: fetchError } = await supabase
        .from('event_registrations')
        .select('*, events(current_attendees)')
        .eq('id', registrationId)
        .eq('user_id', user.id)
        .single();

      if (fetchError || !registration) {
        throw new Error('Registration not found');
      }

      // Update registration status
      const { error: updateError } = await supabase
        .from('event_registrations')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString(),
        })
        .eq('id', registrationId);

      if (updateError) {
        throw new Error(`Failed to cancel registration: ${updateError.message}`);
      }

      // Update event attendee count
      const currentAttendees = (registration.events as any)?.current_attendees || 0;
      if (currentAttendees > 0) {
        const { error: eventUpdateError } = await supabase
          .from('events')
          .update({
            current_attendees: currentAttendees - 1,
            updated_at: new Date().toISOString(),
          })
          .eq('id', registration.event_id);

        if (eventUpdateError) {
          console.error('Failed to update attendee count:', eventUpdateError);
        }
      }

      notificationService.showSuccess('Registration cancelled successfully');

      return true;
    } catch (error) {
      console.error('Error cancelling registration:', error);
      throw error;
    }
  }

  /**
   * Get user's event registrations
   */
  async getUserRegistrations(): Promise<EventRegistration[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from('event_registrations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch registrations: ${error.message}`);
      }

      return data?.map(reg => ({
        id: reg.id,
        eventId: reg.event_id,
        userId: reg.user_id,
        attendeeName: reg.attendee_name,
        attendeeEmail: reg.attendee_email,
        attendeePhone: reg.attendee_phone,
        additionalInfo: reg.additional_info,
        status: reg.status as 'confirmed' | 'cancelled' | 'waitlist',
        ticketNumber: reg.ticket_number,
        registrationDate: new Date(reg.created_at),
      })) || [];
    } catch (error) {
      console.error('Error fetching user registrations:', error);
      throw error;
    }
  }

  /**
   * Search events
   */
  async searchEvents(query: string, category?: string): Promise<Event[]> {
    try {
      const filter: EventsFilter = {
        search: query,
        category,
        status: 'upcoming',
      };

      const result = await this.getEvents(filter, { page: 1, limit: 50 });
      return result.events;
    } catch (error) {
      console.error('Error searching events:', error);
      throw error;
    }
  }

  /**
   * Map Supabase event to app Event model
   */
  private mapSupabaseEventToEvent(supabaseEvent: any): Event {
    return {
      id: supabaseEvent.id,
      title: supabaseEvent.title,
      description: supabaseEvent.description,
      shortDescription: supabaseEvent.short_description || supabaseEvent.description.substring(0, 100) + '...',
      category: {
        id: supabaseEvent.category,
        name: supabaseEvent.category,
        description: `${supabaseEvent.category} events`,
        icon: this.getCategoryIcon(supabaseEvent.category),
        color: this.getCategoryColor(supabaseEvent.category),
      },
      location: {
        id: 'location_' + supabaseEvent.id,
        name: supabaseEvent.location || 'TBD',
        address: supabaseEvent.location || '',
        city: 'Lagos',
        country: 'Nigeria',
        isVirtual: supabaseEvent.location?.toLowerCase().includes('online') || false,
        virtualLink: supabaseEvent.location?.startsWith('http') ? supabaseEvent.location : undefined,
      },
      startDate: new Date(supabaseEvent.start_date),
      endDate: new Date(supabaseEvent.end_date),
      registrationDeadline: supabaseEvent.registration_deadline ? new Date(supabaseEvent.registration_deadline) : undefined,
      imageUrl: supabaseEvent.image_url,
      isPublic: supabaseEvent.is_public !== false,
      isFree: supabaseEvent.is_free !== false,
      price: supabaseEvent.price,
      currency: supabaseEvent.currency || 'USD',
      maxAttendees: supabaseEvent.max_attendees,
      currentAttendees: supabaseEvent.current_attendees || 0,
      registrationRequired: supabaseEvent.registration_required || false,
      tags: [supabaseEvent.category],
      organizer: {
        name: 'Koinonia Global',
        email: 'events@koinoniaglobal.org',
        phone: '+1234567890',
      },
      agenda: [],
      requirements: [],
      createdAt: new Date(supabaseEvent.created_at),
      updatedAt: new Date(supabaseEvent.updated_at),
      status: supabaseEvent.status || 'published',
    };
  }

  /**
   * Get category icon
   */
  private getCategoryIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'conference': '🎤',
      'workshop': '📚',
      'service': '🙏',
      'fellowship': '🤝',
      'prayer': '🕊️',
      'youth': '🎯',
      'children': '👶',
      'default': '📅',
    };

    return icons[category.toLowerCase()] || icons.default;
  }

  /**
   * Get category color
   */
  private getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'conference': '#FF6B6B',
      'workshop': '#4ECDC4',
      'service': '#45B7D1',
      'worship': '#45B7D1',
      'fellowship': '#96CEB4',
      'prayer': '#FFEAA7',
      'youth': '#DDA0DD',
      'children': '#FFB6C1',
      'default': '#95A5A6',
    };

    return colors[category.toLowerCase()] || colors.default;
  }

  /**
   * Seed database with sample Koinonia events
   * This method should be called during app initialization or setup
   */
  async seedSampleEvents(): Promise<void> {
    try {
      console.log('Seeding database with Koinonia sample events...');
      
      // Check if events already exist
      const { data: existingEvents, error: checkError } = await supabase
        .from('events')
        .select('id')
        .limit(1);

      if (checkError) {
        console.error('Error checking existing events:', checkError);
        return;
      }

      // Only seed if no events exist
      if (existingEvents && existingEvents.length > 0) {
        console.log('Events already exist, skipping seed');
        return;
      }

      // Convert and insert sample events
      const eventsToInsert = KOINONIA_SAMPLE_EVENTS.map(convertToSupabaseEvent);
      
      const { error: insertError } = await supabase
        .from('events')
        .insert(eventsToInsert);

      if (insertError) {
        console.error('Error seeding events:', insertError);
        throw insertError;
      }

      console.log(`Successfully seeded ${eventsToInsert.length} sample events`);
      
      // Show success notification
      notificationService.showSuccess(
        `${eventsToInsert.length} sample events have been added to the database`,
        'Events Seeded Successfully'
      );
    } catch (error) {
      console.error('Error seeding sample events:', error);
      notificationService.showError(
        'Failed to seed sample events. Please try again.',
        'Seeding Failed'
      );
      throw error;
    }
  }

  /**
   * Get featured events (conferences and special events)
   */
  async getFeaturedEvents(): Promise<Event[]> {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .in('category', ['conference', 'revival', 'special'])
        .eq('status', 'published')
        .eq('is_public', true)
        .gte('end_date', new Date().toISOString())
        .order('start_date', { ascending: true })
        .limit(5);

      if (error) {
        throw new Error(`Failed to fetch featured events: ${error.message}`);
      }

      return data?.map(event => this.mapSupabaseEventToEvent(event)) || [];
    } catch (error) {
      console.error('Error fetching featured events:', error);
      throw error;
    }
  }

  /**
   * Get upcoming conferences
   */
  async getUpcomingConferences(): Promise<Event[]> {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('category', 'conference')
        .eq('status', 'published')
        .eq('is_public', true)
        .gte('start_date', new Date().toISOString())
        .order('start_date', { ascending: true })
        .limit(10);

      if (error) {
        throw new Error(`Failed to fetch upcoming conferences: ${error.message}`);
      }

      return data?.map(event => this.mapSupabaseEventToEvent(event)) || [];
    } catch (error) {
      console.error('Error fetching upcoming conferences:', error);
      throw error;
    }
  }
}

export const supabaseEventsService = new SupabaseEventsService();