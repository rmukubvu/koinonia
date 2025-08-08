import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { 
  Event, 
  EventsResponse, 
  EventRegistration, 
  EventRegistrationRequest, 
  EventRegistrationResponse,
  EventCategory,
  EVENT_CATEGORIES 
} from '@/utils/eventModels';
import { eventsService, EventsFilter, EventsPagination } from '@/services/eventsService';

// Define the events API
export const eventsApi = createApi({
  reducerPath: 'eventsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/events', // This will be replaced by the service layer
  }),
  tagTypes: ['Event', 'EventRegistration', 'EventCategory'],
  endpoints: (builder) => ({
    // Get events with filtering and pagination
    getEvents: builder.query<EventsResponse, { filter?: EventsFilter; pagination?: EventsPagination }>({
      queryFn: async ({ filter = {}, pagination = { page: 1, limit: 20 } }) => {
        try {
          const data = await eventsService.getEvents(filter, pagination);
          return { data };
        } catch (error) {
          return { error: { status: 'FETCH_ERROR', error: String(error) } };
        }
      },
      providesTags: (result) =>
        result
          ? [
              ...result.events.map(({ id }) => ({ type: 'Event' as const, id })),
              { type: 'Event', id: 'LIST' },
            ]
          : [{ type: 'Event', id: 'LIST' }],
    }),

    // Get upcoming events
    getUpcomingEvents: builder.query<EventsResponse, { limit?: number }>({
      queryFn: async ({ limit = 10 }) => {
        try {
          const data = await eventsService.getEvents(
            { status: 'upcoming' },
            { page: 1, limit }
          );
          return { data };
        } catch (error) {
          return { error: { status: 'FETCH_ERROR', error: String(error) } };
        }
      },
      providesTags: [{ type: 'Event', id: 'UPCOMING' }],
    }),

    // Get events by category
    getEventsByCategory: builder.query<EventsResponse, { category: string; limit?: number }>({
      queryFn: async ({ category, limit = 20 }) => {
        try {
          const data = await eventsService.getEvents(
            { category: category !== 'all' ? category : undefined },
            { page: 1, limit }
          );
          return { data };
        } catch (error) {
          return { error: { status: 'FETCH_ERROR', error: String(error) } };
        }
      },
      providesTags: (result, error, { category }) => [
        { type: 'Event', id: `CATEGORY_${category}` },
      ],
    }),

    // Get single event by ID
    getEventById: builder.query<Event, string>({
      queryFn: async (eventId) => {
        try {
          const data = await eventsService.getEventById(eventId);
          if (!data) {
            return { error: { status: 404, data: 'Event not found' } };
          }
          return { data };
        } catch (error) {
          return { error: { status: 'FETCH_ERROR', error: String(error) } };
        }
      },
      providesTags: (result, error, id) => [{ type: 'Event', id }],
    }),

    // Search events
    searchEvents: builder.query<Event[], { query: string; category?: string }>({
      queryFn: async ({ query, category }) => {
        try {
          const data = await eventsService.searchEvents(query, category);
          return { data };
        } catch (error) {
          return { error: { status: 'FETCH_ERROR', error: String(error) } };
        }
      },
      providesTags: [{ type: 'Event', id: 'SEARCH' }],
    }),

    // Register for event
    registerForEvent: builder.mutation<EventRegistrationResponse, EventRegistrationRequest>({
      queryFn: async (registrationData) => {
        try {
          const data = await eventsService.registerForEvent(registrationData);
          return { data };
        } catch (error) {
          return { error: { status: 'FETCH_ERROR', error: String(error) } };
        }
      },
      invalidatesTags: (result, error, { eventId }) => [
        { type: 'Event', id: eventId },
        { type: 'EventRegistration', id: 'LIST' },
      ],
    }),

    // Get user registrations
    getUserRegistrations: builder.query<EventRegistration[], void>({
      queryFn: async () => {
        try {
          const data = await eventsService.getUserRegistrations();
          return { data };
        } catch (error) {
          return { error: { status: 'FETCH_ERROR', error: String(error) } };
        }
      },
      providesTags: [{ type: 'EventRegistration', id: 'LIST' }],
    }),

    // Cancel registration
    cancelRegistration: builder.mutation<boolean, string>({
      queryFn: async (registrationId) => {
        try {
          const data = await eventsService.cancelRegistration(registrationId);
          return { data };
        } catch (error) {
          return { error: { status: 'FETCH_ERROR', error: String(error) } };
        }
      },
      invalidatesTags: [{ type: 'EventRegistration', id: 'LIST' }],
    }),

    // Get event categories
    getEventCategories: builder.query<EventCategory[], void>({
      queryFn: async () => {
        try {
          // For now, return static categories
          // In the future, this could fetch from an API
          return { data: EVENT_CATEGORIES };
        } catch (error) {
          return { error: { status: 'FETCH_ERROR', error: String(error) } };
        }
      },
      providesTags: [{ type: 'EventCategory', id: 'LIST' }],
    }),
  }),
});

// Export hooks for usage in functional components
export const {
  useGetEventsQuery,
  useGetUpcomingEventsQuery,
  useGetEventsByCategoryQuery,
  useGetEventByIdQuery,
  useSearchEventsQuery,
  useLazySearchEventsQuery,
  useRegisterForEventMutation,
  useGetUserRegistrationsQuery,
  useCancelRegistrationMutation,
  useGetEventCategoriesQuery,
} = eventsApi;

// Export the reducer
export default eventsApi.reducer;
