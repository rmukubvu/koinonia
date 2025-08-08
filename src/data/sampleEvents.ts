// Sample events based on real Koinonia Global conferences
export const KOINONIA_SAMPLE_EVENTS = [
  {
    id: 'usa-sound-of-revival-2025',
    title: 'The Sound of Revival - USA Conference',
    description: 'Join us for a powerful apostolic conference featuring renowned speakers Pastor Nathaniel Bassey, Pastor Joshua Selman, and Pastor Dunsin Oyekan. Experience the sound of revival as we gather for worship, teaching, and spiritual breakthrough.',
    short_description: 'USA Apostolic Conference with Pastor Nathaniel Bassey, Joshua Selman, and Dunsin Oyekan',
    category: 'conference',
    location: {
      name: 'Nassau Veterans Memorial Coliseum',
      address: '1255 Hempstead Turnpike, Uniondale',
      city: 'Long Island',
      state: 'New York',
      country: 'USA',
      zipCode: '11553',
      isVirtual: false,
      capacity: 15000
    },
    start_date: '2025-08-14T17:00:00Z', // 5PM on August 14th
    end_date: '2025-08-15T21:00:00Z',   // 9PM on August 15th
    registration_deadline: '2025-08-10T23:59:59Z',
    image_url: '/images/events/usa-sound-of-revival-2025.jpg',
    is_public: true,
    is_free: true,
    max_attendees: 15000,
    current_attendees: 0,
    registration_required: true,
    status: 'published',
    organizer: {
      name: 'Koinonia Global',
      email: 'events@koinoniaglobal.org',
      phone: '+1-555-KOINONIA'
    },
    speakers: [
      {
        name: 'Pastor Nathaniel Bassey',
        title: 'Host & Lead Pastor',
        bio: 'Renowned worship leader and pastor'
      },
      {
        name: 'Pastor Joshua Selman',
        title: 'Guest Speaker',
        bio: 'Apostolic teacher and revivalist'
      },
      {
        name: 'Pastor Dunsin Oyekan',
        title: 'Worship Leader',
        bio: 'Anointed worship leader and psalmist'
      }
    ],
    schedule: [
      {
        date: '2025-08-14',
        sessions: [
          {
            time: '5:00 PM',
            title: 'Opening Ceremony & Worship',
            speaker: 'Pastor Dunsin Oyekan',
            duration: '2 hours'
          }
        ]
      },
      {
        date: '2025-08-15',
        sessions: [
          {
            time: '9:00 AM',
            title: 'Morning Glory Session',
            speaker: 'Pastor Joshua Selman',
            duration: '3 hours'
          },
          {
            time: '5:00 PM',
            title: 'Evening Revival Service',
            speaker: 'Pastor Nathaniel Bassey',
            duration: '4 hours'
          }
        ]
      }
    ],
    tags: ['revival', 'conference', 'apostolic', 'usa', 'worship', 'breakthrough'],
    scripture_reference: 'Ezekiel 37:10'
  },
  {
    id: 'canada-sound-of-revival-2025',
    title: 'The Sound of Revival - Canada Conference',
    description: 'Experience the sound of revival in Canada! Join Pastor Nathaniel Bassey, Pastor Joshua Selman, and Pastor Dunsin Oyekan for an unforgettable apostolic conference filled with worship, teaching, and divine encounters.',
    short_description: 'Canada Apostolic Conference with Pastor Nathaniel Bassey, Joshua Selman, and Dunsin Oyekan',
    category: 'conference',
    location: {
      name: 'BMO Convention Centre',
      address: '1912 Flores Ladue Parade SE',
      city: 'Calgary',
      state: 'Alberta',
      country: 'Canada',
      zipCode: 'T2G 5W4',
      isVirtual: false,
      capacity: 8000
    },
    start_date: '2025-08-21T17:00:00Z', // 5PM on August 21st
    end_date: '2025-08-22T21:00:00Z',   // 9PM on August 22nd
    registration_deadline: '2025-08-17T23:59:59Z',
    image_url: '/images/events/canada-sound-of-revival-2025.jpg',
    is_public: true,
    is_free: true,
    max_attendees: 8000,
    current_attendees: 0,
    registration_required: true,
    status: 'published',
    organizer: {
      name: 'Koinonia Global Canada',
      email: 'canada@koinoniaglobal.org',
      phone: '+1-403-KOINONIA'
    },
    speakers: [
      {
        name: 'Pastor Nathaniel Bassey',
        title: 'Host & Lead Pastor',
        bio: 'Renowned worship leader and pastor'
      },
      {
        name: 'Pastor Joshua Selman',
        title: 'Guest Speaker',
        bio: 'Apostolic teacher and revivalist'
      },
      {
        name: 'Pastor Dunsin Oyekan',
        title: 'Worship Leader',
        bio: 'Anointed worship leader and psalmist'
      }
    ],
    schedule: [
      {
        date: '2025-08-21',
        sessions: [
          {
            time: '5:00 PM',
            title: 'Opening Ceremony & Worship',
            speaker: 'Pastor Dunsin Oyekan',
            duration: '2 hours'
          }
        ]
      },
      {
        date: '2025-08-22',
        sessions: [
          {
            time: '9:00 AM',
            title: 'Morning Glory Session',
            speaker: 'Pastor Joshua Selman',
            duration: '3 hours'
          },
          {
            time: '5:00 PM',
            title: 'Evening Revival Service',
            speaker: 'Pastor Nathaniel Bassey',
            duration: '4 hours'
          }
        ]
      }
    ],
    tags: ['revival', 'conference', 'apostolic', 'canada', 'worship', 'breakthrough'],
    scripture_reference: 'Ezekiel 37:10'
  },
  {
    id: 'sunday-worship-service',
    title: 'Sunday Worship Service',
    description: 'Join us every Sunday for our weekly worship service filled with praise, worship, and the Word of God. Experience the presence of God as we gather together in unity.',
    short_description: 'Weekly Sunday worship service with praise and teaching',
    category: 'worship',
    location: {
      name: 'Koinonia Global Sanctuary',
      address: '123 Church Street',
      city: 'Lagos',
      state: 'Lagos',
      country: 'Nigeria',
      isVirtual: false,
      capacity: 2000
    },
    start_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // Next Sunday
    end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000).toISOString(), // 3 hours later
    is_public: true,
    is_free: true,
    max_attendees: 2000,
    current_attendees: 0,
    registration_required: false,
    status: 'published',
    organizer: {
      name: 'Koinonia Global',
      email: 'worship@koinoniaglobal.org',
      phone: '+234-KOINONIA'
    },
    tags: ['worship', 'sunday', 'service', 'weekly'],
    recurring: {
      frequency: 'weekly',
      daysOfWeek: [0], // Sunday
      endDate: null
    }
  },
  {
    id: 'prayer-and-fasting-2025',
    title: '21 Days Prayer and Fasting',
    description: 'Join us for 21 days of intensive prayer and fasting as we seek God\'s face for breakthrough, revival, and transformation in our lives and communities.',
    short_description: '21 days of prayer and fasting for breakthrough and revival',
    category: 'prayer',
    location: {
      name: 'Koinonia Global Sanctuary',
      address: '123 Church Street',
      city: 'Lagos',
      state: 'Lagos',
      country: 'Nigeria',
      isVirtual: true,
      virtualLink: 'https://live.koinoniaglobal.org/prayer-fasting',
      capacity: null // Unlimited for virtual
    },
    start_date: '2025-01-01T06:00:00Z', // January 1st, 6AM
    end_date: '2025-01-21T18:00:00Z',   // January 21st, 6PM
    is_public: true,
    is_free: true,
    registration_required: true,
    status: 'published',
    organizer: {
      name: 'Koinonia Global Prayer Ministry',
      email: 'prayer@koinoniaglobal.org',
      phone: '+234-KOINONIA'
    },
    tags: ['prayer', 'fasting', 'breakthrough', 'revival', 'spiritual-discipline'],
    schedule: [
      {
        title: 'Daily Prayer Sessions',
        sessions: [
          {
            time: '6:00 AM',
            title: 'Morning Prayer',
            duration: '1 hour'
          },
          {
            time: '12:00 PM',
            title: 'Midday Prayer',
            duration: '30 minutes'
          },
          {
            time: '6:00 PM',
            title: 'Evening Prayer',
            duration: '1 hour'
          }
        ]
      }
    ]
  },
  {
    id: 'youth-conference-2025',
    title: 'Koinonia Youth Conference 2025',
    description: 'A dynamic conference designed specifically for young people. Experience powerful worship, relevant teaching, and connect with other young believers from around the world.',
    short_description: 'Dynamic youth conference with worship and relevant teaching',
    category: 'youth',
    location: {
      name: 'Youth Center Auditorium',
      address: '456 Youth Street',
      city: 'Abuja',
      state: 'FCT',
      country: 'Nigeria',
      isVirtual: false,
      capacity: 1500
    },
    start_date: '2025-07-15T10:00:00Z',
    end_date: '2025-07-17T20:00:00Z',
    registration_deadline: '2025-07-10T23:59:59Z',
    is_public: true,
    is_free: false,
    price: 5000, // NGN
    currency: 'NGN',
    max_attendees: 1500,
    current_attendees: 0,
    registration_required: true,
    status: 'published',
    organizer: {
      name: 'Koinonia Youth Ministry',
      email: 'youth@koinoniaglobal.org',
      phone: '+234-YOUTH-KG'
    },
    tags: ['youth', 'conference', 'worship', 'teaching', 'fellowship'],
    ageRestriction: {
      minAge: 13,
      maxAge: 35
    }
  }
];

// Helper function to convert sample events to database format
export const convertToSupabaseEvent = (event: any) => {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    short_description: event.short_description,
    category: event.category,
    location: JSON.stringify(event.location),
    start_date: event.start_date,
    end_date: event.end_date,
    registration_deadline: event.registration_deadline,
    image_url: event.image_url,
    is_public: event.is_public,
    is_free: event.is_free,
    price: event.price,
    currency: event.currency,
    max_attendees: event.max_attendees,
    current_attendees: event.current_attendees,
    registration_required: event.registration_required,
    status: event.status,
    organizer: JSON.stringify(event.organizer),
    speakers: JSON.stringify(event.speakers),
    schedule: JSON.stringify(event.schedule),
    tags: event.tags,
    scripture_reference: event.scripture_reference,
    metadata: JSON.stringify({
      recurring: event.recurring,
      ageRestriction: event.ageRestriction,
      virtualLink: event.location?.virtualLink
    }),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
};