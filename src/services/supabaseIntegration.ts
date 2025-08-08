import { supabase } from './supabase';
import { supabaseUserService } from './supabaseUserService';
import { supabaseEventsService } from './supabaseEventsService';
import { supabasePrayerService } from './supabasePrayerService';
import { supabaseDonationService } from './supabaseDonationService';
import { supabaseFeedbackService } from './supabaseFeedbackService';
import { notificationService } from './notificationService';
import { errorService } from './errorService';

/**
 * Main Supabase integration service that coordinates all Supabase services
 */
class SupabaseIntegration {
  private isInitialized = false;

  /**
   * Initialize all Supabase services
   */
  async initialize(): Promise<void> {
    try {
      console.log('Initializing Supabase integration...');

      // Initialize user service first
      await supabaseUserService.initialize();

      // Set up real-time subscriptions
      await this.setupRealtimeSubscriptions();

      // Initialize notification service
      await notificationService.initialize();

      // Seed sample events if needed (only on first run)
      try {
        await supabaseEventsService.seedSampleEvents();
      } catch (error) {
        console.warn('Failed to seed sample events:', error);
        // Don't throw error as this is not critical for app functionality
      }

      this.isInitialized = true;
      console.log('Supabase integration initialized successfully');

      // Show welcome notification if user is signed in
      const currentUser = supabaseUserService.getCurrentUser();
      if (currentUser) {
        notificationService.showSuccess(
          `Welcome back, ${currentUser.name}!`,
          'Connected to Koinonia Global'
        );
      }
    } catch (error) {
      console.error('Failed to initialize Supabase integration:', error);
      errorService.logError(error as Error, {
        type: 'supabase_initialization_error',
      });
      throw error;
    }
  }

  /**
   * Set up real-time subscriptions for live updates
   */
  private async setupRealtimeSubscriptions(): Promise<void> {
    try {
      // Subscribe to prayer request updates
      supabase
        .channel('prayer_requests')
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'prayer_requests',
          },
          (payload) => {
            console.log('Prayer request updated:', payload);
            
            // Show notification if prayer was answered
            if (payload.new.is_answered && !payload.old.is_answered) {
              notificationService.showSuccess(
                'Your prayer has been answered! 🙏',
                'Prayer Update'
              );
            }
          }
        )
        .subscribe();

      // Subscribe to event updates
      supabase
        .channel('events')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'events',
          },
          (payload) => {
            console.log('Event updated:', payload);
            
            if (payload.eventType === 'INSERT') {
              notificationService.showInfo(
                `New event: ${payload.new.title}`,
                'New Event Available'
              );
            }
          }
        )
        .subscribe();

      // Subscribe to donation updates
      supabase
        .channel('donations')
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'donations',
          },
          (payload) => {
            console.log('Donation updated:', payload);
            
            // Show notification when donation status changes
            if (payload.new.status !== payload.old.status) {
              const status = payload.new.status;
              const amount = payload.new.amount;
              const currency = payload.new.currency;
              
              switch (status) {
                case 'completed':
                  notificationService.showSuccess(
                    `Your donation of ${currency} ${amount} has been processed successfully!`,
                    'Donation Completed'
                  );
                  break;
                case 'failed':
                  notificationService.showError(
                    `Your donation of ${currency} ${amount} failed. Please try again.`,
                    'Donation Failed'
                  );
                  break;
              }
            }
          }
        )
        .subscribe();

      // Subscribe to notifications
      supabase
        .channel('notifications')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
          },
          (payload) => {
            console.log('New notification:', payload);
            
            // Show toast notification
            const notification = payload.new;
            notificationService.showInfo(
              notification.body,
              notification.title
            );
          }
        )
        .subscribe();

      console.log('Real-time subscriptions set up successfully');
    } catch (error) {
      console.error('Failed to set up real-time subscriptions:', error);
      // Don't throw error as this is not critical for app functionality
    }
  }

  /**
   * Get connection status
   */
  getConnectionStatus(): {
    isConnected: boolean;
    isInitialized: boolean;
    user: any;
  } {
    return {
      isConnected: supabase.realtime.isConnected(),
      isInitialized: this.isInitialized,
      user: supabaseUserService.getCurrentUser(),
    };
  }

  /**
   * Reconnect to Supabase
   */
  async reconnect(): Promise<void> {
    try {
      console.log('Reconnecting to Supabase...');
      
      // Reconnect realtime
      supabase.realtime.connect();
      
      // Reinitialize services
      await this.initialize();
      
      notificationService.showSuccess('Reconnected to Koinonia Global');
    } catch (error) {
      console.error('Failed to reconnect to Supabase:', error);
      notificationService.showError('Failed to reconnect. Please check your internet connection.');
      throw error;
    }
  }

  /**
   * Disconnect from Supabase
   */
  disconnect(): void {
    try {
      console.log('Disconnecting from Supabase...');
      
      // Disconnect realtime
      supabase.realtime.disconnect();
      
      this.isInitialized = false;
      console.log('Disconnected from Supabase');
    } catch (error) {
      console.error('Error disconnecting from Supabase:', error);
    }
  }

  /**
   * Get all services
   */
  getServices() {
    return {
      user: supabaseUserService,
      events: supabaseEventsService,
      prayer: supabasePrayerService,
      donations: supabaseDonationService,
      feedback: supabaseFeedbackService,
    };
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{
    status: 'healthy' | 'unhealthy';
    services: {
      database: boolean;
      realtime: boolean;
      auth: boolean;
    };
  }> {
    try {
      // Test database connection
      const { error: dbError } = await supabase
        .from('users')
        .select('count')
        .limit(1);

      // Test auth
      const { error: authError } = await supabase.auth.getUser();

      // Test realtime
      const realtimeConnected = supabase.realtime.isConnected();

      const services = {
        database: !dbError,
        realtime: realtimeConnected,
        auth: !authError,
      };

      const allHealthy = Object.values(services).every(Boolean);

      return {
        status: allHealthy ? 'healthy' : 'unhealthy',
        services,
      };
    } catch (error) {
      console.error('Health check failed:', error);
      return {
        status: 'unhealthy',
        services: {
          database: false,
          realtime: false,
          auth: false,
        },
      };
    }
  }
}

export const supabaseIntegration = new SupabaseIntegration();