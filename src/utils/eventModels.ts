// Event Models and Types

export interface EventCategory {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
}

export interface EventLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  capacity?: number;
  isVirtual: boolean;
  virtualLink?: string;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  userId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  registrationDate: Date;
  status: 'confirmed' | 'pending' | 'cancelled' | 'waitlist';
  ticketNumber: string;
  additionalInfo?: {
    dietaryRequirements?: string;
    specialNeeds?: string;
    emergencyContact?: {
      name: string;
      phone: string;
    };
  };
}

export interface Event {
  id: string;
  title: string;
  description: string;
  shortDescription: string;
  category: EventCategory;
  location: EventLocation;
  startDate: Date;
  endDate: Date;
  registrationDeadline?: Date;
  imageUrl?: string;
  thumbnailUrl?: string;
  isPublic: boolean;
  isFree: boolean;
  price?: number;
  currency?: string;
  maxAttendees?: number;
  currentAttendees: number;
  registrationRequired: boolean;
  tags: string[];
  organizer: {
    name: string;
    email: string;
    phone?: string;
  };
  agenda?: EventAgendaItem[];
  requirements?: string[];
  whatToBring?: string[];
  createdAt: Date;
  updatedAt: Date;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
}

export interface EventAgendaItem {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  speaker?: string;
  location?: string;
}

export interface EventsResponse {
  events: Event[];
  totalCount: number;
  hasMore: boolean;
  nextCursor?: string;
}

export interface EventRegistrationRequest {
  eventId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  additionalInfo?: {
    dietaryRequirements?: string;
    specialNeeds?: string;
    emergencyContact?: {
      name: string;
      phone: string;
    };
  };
}

export interface EventRegistrationResponse {
  registration: EventRegistration;
  ticketUrl?: string;
  confirmationMessage: string;
}

// Event Categories
export const EVENT_CATEGORIES: EventCategory[] = [
  {
    id: 'all',
    name: 'All Events',
    description: 'All upcoming events',
    color: '#E4405F',
    icon: '📅',
  },
  {
    id: 'worship',
    name: 'Worship Services',
    description: 'Sunday services and special worship events',
    color: '#833AB4',
    icon: '🙏',
  },
  {
    id: 'conference',
    name: 'Conferences',
    description: 'Annual conferences and special gatherings',
    color: '#F77737',
    icon: '🎤',
  },
  {
    id: 'workshop',
    name: 'Workshops',
    description: 'Educational workshops and training sessions',
    color: '#00C851',
    icon: '📚',
  },
  {
    id: 'youth',
    name: 'Youth Events',
    description: 'Events specifically for young people',
    color: '#FF8800',
    icon: '🎯',
  },
  {
    id: 'community',
    name: 'Community',
    description: 'Community outreach and social events',
    color: '#007bff',
    icon: '🤝',
  },
  {
    id: 'prayer',
    name: 'Prayer Meetings',
    description: 'Prayer sessions and spiritual gatherings',
    color: '#6c757d',
    icon: '🕊️',
  },
];

// Event Status Colors
export const EVENT_STATUS_COLORS = {
  draft: '#6c757d',
  published: '#00C851',
  cancelled: '#ED4956',
  completed: '#007bff',
} as const;

// Registration Status Colors
export const REGISTRATION_STATUS_COLORS = {
  confirmed: '#00C851',
  pending: '#FF8800',
  cancelled: '#ED4956',
  waitlist: '#6c757d',
} as const;

// Utility functions
export const getEventCategory = (categoryId: string): EventCategory => {
  return EVENT_CATEGORIES.find(cat => cat.id === categoryId) || EVENT_CATEGORIES[0];
};

export const isEventUpcoming = (event: Event): boolean => {
  return new Date(event.startDate) > new Date();
};

export const isEventOngoing = (event: Event): boolean => {
  const now = new Date();
  return new Date(event.startDate) <= now && new Date(event.endDate) >= now;
};

export const isEventPast = (event: Event): boolean => {
  return new Date(event.endDate) < new Date();
};

export const canRegisterForEvent = (event: Event): boolean => {
  if (!event.registrationRequired) return false;
  if (event.status !== 'published') return false;
  if (isEventPast(event)) return false;
  
  if (event.registrationDeadline && new Date(event.registrationDeadline) < new Date()) {
    return false;
  }
  
  if (event.maxAttendees && event.currentAttendees >= event.maxAttendees) {
    return false;
  }
  
  return true;
};

export const isEventFull = (event: Event): boolean => {
  return event.maxAttendees ? event.currentAttendees >= event.maxAttendees : false;
};

export const getEventStatusText = (event: Event): string => {
  if (isEventOngoing(event)) return 'Happening Now';
  if (isEventPast(event)) return 'Completed';
  if (isEventUpcoming(event)) return 'Upcoming';
  return 'Unknown';
};

export const formatEventDate = (startDate: Date, endDate: Date): string => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  const isSameDay = start.toDateString() === end.toDateString();
  
  if (isSameDay) {
    return `${start.toLocaleDateString()} • ${start.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })} - ${end.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })}`;
  }
  
  return `${start.toLocaleDateString()} ${start.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  })} - ${end.toLocaleDateString()} ${end.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  })}`;
};

export const getTimeUntilEvent = (eventDate: Date): string => {
  const now = new Date();
  const event = new Date(eventDate);
  const diffMs = event.getTime() - now.getTime();
  
  if (diffMs <= 0) return 'Event has started';
  
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''} left`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} left`;
  } else if (minutes > 0) {
    return `${minutes} minute${minutes > 1 ? 's' : ''} left`;
  } else {
    return 'Starting soon';
  }
};

// Mock data for development
export const MOCK_EVENTS: Event[] = [
  {
    id: '1',
    title: 'Sunday Worship Service',
    description: 'Join us for our weekly worship service filled with praise, worship, and the Word of God.',
    shortDescription: 'Weekly worship service with praise and teaching',
    category: EVENT_CATEGORIES[1], // worship
    location: {
      id: 'main-sanctuary',
      name: 'Main Sanctuary',
      address: '123 Church Street',
      city: 'Lagos',
      country: 'Nigeria',
      capacity: 500,
      isVirtual: false,
    },
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Next week
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000), // 2 hours later
    isPublic: true,
    isFree: true,
    maxAttendees: 500,
    currentAttendees: 234,
    registrationRequired: false,
    tags: ['worship', 'sunday', 'service'],
    organizer: {
      name: 'Koinonia Global',
      email: 'events@koinoniaglobal.com',
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    status: 'published',
  },
  {
    id: '2',
    title: 'Annual Conference 2025',
    description: 'Our biggest event of the year featuring renowned speakers, workshops, and fellowship opportunities.',
    shortDescription: 'Annual conference with speakers and workshops',
    category: EVENT_CATEGORIES[2], // conference
    location: {
      id: 'conference-center',
      name: 'Lagos Conference Center',
      address: '456 Conference Ave',
      city: 'Lagos',
      country: 'Nigeria',
      capacity: 2000,
      isVirtual: false,
    },
    startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Next month
    endDate: new Date(Date.now() + 32 * 24 * 60 * 60 * 1000), // 3 days later
    registrationDeadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    isPublic: true,
    isFree: true,
    maxAttendees: 2000,
    currentAttendees: 856,
    registrationRequired: true,
    tags: ['conference', 'annual', 'speakers', 'workshops'],
    organizer: {
      name: 'Koinonia Global',
      email: 'conference@koinoniaglobal.com',
    },
    agenda: [
      {
        id: 'opening',
        title: 'Opening Ceremony',
        startTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        endTime: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        speaker: 'Pastor John Doe',
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
    status: 'published',
  },
];
