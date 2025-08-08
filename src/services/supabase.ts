import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Enable automatic token refresh
    autoRefreshToken: true,
    // Persist auth state in AsyncStorage
    persistSession: true,
    // Detect auth state changes
    detectSessionInUrl: false,
  },
  realtime: {
    // Enable real-time features
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Database types (will be auto-generated later)
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          phone?: string;
          city?: string;
          country?: string;
          expo_push_token?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          name: string;
          phone?: string;
          city?: string;
          country?: string;
          expo_push_token?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          phone?: string;
          city?: string;
          country?: string;
          expo_push_token?: string;
          updated_at?: string;
        };
      };
      events: {
        Row: {
          id: string;
          title: string;
          description: string;
          start_date: string;
          end_date: string;
          location: string;
          category: string;
          max_attendees?: number;
          current_attendees: number;
          image_url?: string;
          is_free: boolean;
          price?: number;
          currency?: string;
          status: 'draft' | 'published' | 'cancelled' | 'completed';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          start_date: string;
          end_date: string;
          location: string;
          category: string;
          max_attendees?: number;
          current_attendees?: number;
          image_url?: string;
          is_free?: boolean;
          price?: number;
          currency?: string;
          status?: 'draft' | 'published' | 'cancelled' | 'completed';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          start_date?: string;
          end_date?: string;
          location?: string;
          category?: string;
          max_attendees?: number;
          current_attendees?: number;
          image_url?: string;
          is_free?: boolean;
          price?: number;
          currency?: string;
          status?: 'draft' | 'published' | 'cancelled' | 'completed';
          updated_at?: string;
        };
      };
      event_registrations: {
        Row: {
          id: string;
          event_id: string;
          user_id: string;
          attendee_name: string;
          attendee_email: string;
          attendee_phone?: string;
          additional_info?: string;
          status: 'confirmed' | 'cancelled' | 'waitlist';
          ticket_number: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          user_id: string;
          attendee_name: string;
          attendee_email: string;
          attendee_phone?: string;
          additional_info?: string;
          status?: 'confirmed' | 'cancelled' | 'waitlist';
          ticket_number: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          user_id?: string;
          attendee_name?: string;
          attendee_email?: string;
          attendee_phone?: string;
          additional_info?: string;
          status?: 'confirmed' | 'cancelled' | 'waitlist';
          ticket_number?: string;
          updated_at?: string;
        };
      };
      prayer_requests: {
        Row: {
          id: string;
          user_id: string;
          request: string;
          category: 'healing' | 'guidance' | 'thanksgiving' | 'general';
          response?: string;
          scripture_references?: string[];
          is_private: boolean;
          is_answered: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          request: string;
          category: 'healing' | 'guidance' | 'thanksgiving' | 'general';
          response?: string;
          scripture_references?: string[];
          is_private?: boolean;
          is_answered?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          request?: string;
          category?: 'healing' | 'guidance' | 'thanksgiving' | 'general';
          response?: string;
          scripture_references?: string[];
          is_private?: boolean;
          is_answered?: boolean;
          updated_at?: string;
        };
      };
      donations: {
        Row: {
          id: string;
          user_id: string;
          amount: number;
          currency: string;
          type: 'tithe' | 'offering' | 'building' | 'conference' | 'general';
          payment_method: 'paystack' | 'stripe';
          transaction_id: string;
          status: 'pending' | 'completed' | 'failed' | 'refunded';
          donor_info: any;
          metadata?: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          amount: number;
          currency: string;
          type: 'tithe' | 'offering' | 'building' | 'conference' | 'general';
          payment_method: 'paystack' | 'stripe';
          transaction_id: string;
          status?: 'pending' | 'completed' | 'failed' | 'refunded';
          donor_info: any;
          metadata?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          amount?: number;
          currency?: string;
          type?: 'tithe' | 'offering' | 'building' | 'conference' | 'general';
          payment_method?: 'paystack' | 'stripe';
          transaction_id?: string;
          status?: 'pending' | 'completed' | 'failed' | 'refunded';
          donor_info?: any;
          metadata?: any;
          updated_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          body: string;
          data?: any;
          type: 'prayer_reminder' | 'event_reminder' | 'donation_receipt' | 'general';
          sent_at: string;
          read_at?: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          body: string;
          data?: any;
          type: 'prayer_reminder' | 'event_reminder' | 'donation_receipt' | 'general';
          sent_at?: string;
          read_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          body?: string;
          data?: any;
          type?: 'prayer_reminder' | 'event_reminder' | 'donation_receipt' | 'general';
          sent_at?: string;
          read_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}

// Helper functions for common operations
export const supabaseHelpers = {
  // Get current user
  getCurrentUser: () => supabase.auth.getUser(),
  
  // Sign in with email
  signInWithEmail: (email: string, password: string) =>
    supabase.auth.signInWithPassword({ email, password }),
  
  // Sign up with email
  signUpWithEmail: (email: string, password: string, userData?: any) =>
    supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: userData
      }
    }),
  
  // Sign out
  signOut: () => supabase.auth.signOut(),
  
  // Listen to auth changes
  onAuthStateChange: (callback: (event: string, session: any) => void) =>
    supabase.auth.onAuthStateChange(callback),
};