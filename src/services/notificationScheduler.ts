import * as Notifications from 'expo-notifications';
import { notificationService } from './notificationService';
import { storageService } from './storage';
import { Event } from '../utils/eventModels';
import { PrayerRequest } from '../utils/prayerModels';

export interface ScheduledNotification {
  id: string;
  type: 'prayer_reminder' | 'event_reminder' | 'donation_receipt' | 'general';
  title: string;
  body: string;
  data?: Record<string, any>;
  scheduledFor: Date;
  isActive: boolean;
}

class NotificationScheduler {
  private static instance: NotificationScheduler;
  private scheduledNotifications: ScheduledNotification[] = [];

  static getInstance(): NotificationScheduler {
    if (!NotificationScheduler.instance) {
      NotificationScheduler.instance = new NotificationScheduler();
    }
    return NotificationScheduler.instance;
  }

  async initialize(): Promise<void> {
    try {
      // Load existing scheduled notifications
      const saved = await storageService.getItem<ScheduledNotification[]>('scheduled_notifications');
      if (saved) {
        this.scheduledNotifications = saved;
        // Clean up expired notifications
        await this.cleanupExpiredNotifications();
      }
    } catch (error) {
      console.error('Error initializing notification scheduler:', error);
    }
  }

  /**
   * Schedule a prayer reminder notification
   */
  async schedulePrayerReminder(
    prayerRequest: PrayerRequest,
    reminderTime: Date
  ): Promise<string> {
    const notification: ScheduledNotification = {
      id: `prayer_${prayerRequest.id}_${Date.now()}`,
      type: 'prayer_reminder',
      title: 'Prayer Reminder',
      body: `Don't forget to pray: ${prayerRequest.request.substring(0, 50)}...`,
      data: {
        prayerId: prayerRequest.id,
        category: prayerRequest.category,
      },
      scheduledFor: reminderTime,
      isActive: true,
    };

    return await this.scheduleNotification(notification);
  }

  /**
   * Schedule event reminder notifications
   */
  async scheduleEventReminders(event: Event): Promise<string[]> {
    const notificationIds: string[] = [];
    const eventDate = new Date(event.startDate);
    const now = new Date();

    // Schedule 24 hours before
    const oneDayBefore = new Date(eventDate.getTime() - 24 * 60 * 60 * 1000);
    if (oneDayBefore > now) {
      const notification: ScheduledNotification = {
        id: `event_24h_${event.id}`,
        type: 'event_reminder',
        title: 'Event Tomorrow',
        body: `${event.title} is tomorrow at ${event.startDate.toLocaleTimeString()}`,
        data: {
          eventId: event.id,
          reminderType: '24h',
        },
        scheduledFor: oneDayBefore,
        isActive: true,
      };
      
      const id = await this.scheduleNotification(notification);
      notificationIds.push(id);
    }

    // Schedule 1 hour before
    const oneHourBefore = new Date(eventDate.getTime() - 60 * 60 * 1000);
    if (oneHourBefore > now) {
      const notification: ScheduledNotification = {
        id: `event_1h_${event.id}`,
        type: 'event_reminder',
        title: 'Event Starting Soon',
        body: `${event.title} starts in 1 hour`,
        data: {
          eventId: event.id,
          reminderType: '1h',
        },
        scheduledFor: oneHourBefore,
        isActive: true,
      };
      
      const id = await this.scheduleNotification(notification);
      notificationIds.push(id);
    }

    return notificationIds;
  }

  /**
   * Schedule donation receipt notification
   */
  async scheduleDonationReceipt(
    donationId: string,
    amount: number,
    currency: string,
    type: string
  ): Promise<string> {
    const notification: ScheduledNotification = {
      id: `donation_receipt_${donationId}`,
      type: 'donation_receipt',
      title: 'Donation Confirmed',
      body: `Your ${type} donation of ${currency} ${amount} has been processed. Thank you!`,
      data: {
        donationId,
        amount,
        currency,
        type,
      },
      scheduledFor: new Date(Date.now() + 5000), // 5 seconds delay
      isActive: true,
    };

    return await this.scheduleNotification(notification);
  }

  /**
   * Schedule a general notification
   */
  async scheduleGeneralNotification(
    title: string,
    body: string,
    scheduledFor: Date,
    data?: Record<string, any>
  ): Promise<string> {
    const notification: ScheduledNotification = {
      id: `general_${Date.now()}`,
      type: 'general',
      title,
      body,
      data,
      scheduledFor,
      isActive: true,
    };

    return await this.scheduleNotification(notification);
  }

  /**
   * Cancel a scheduled notification
   */
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      // Cancel from system
      await notificationService.cancelNotification(notificationId);
      
      // Remove from our tracking
      this.scheduledNotifications = this.scheduledNotifications.filter(
        n => n.id !== notificationId
      );
      
      await this.saveScheduledNotifications();
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }

  /**
   * Cancel all notifications of a specific type
   */
  async cancelNotificationsByType(type: ScheduledNotification['type']): Promise<void> {
    const notificationsToCancel = this.scheduledNotifications.filter(n => n.type === type);
    
    for (const notification of notificationsToCancel) {
      await this.cancelNotification(notification.id);
    }
  }

  /**
   * Cancel all event notifications for a specific event
   */
  async cancelEventNotifications(eventId: string): Promise<void> {
    const eventNotifications = this.scheduledNotifications.filter(
      n => n.type === 'event_reminder' && n.data?.eventId === eventId
    );
    
    for (const notification of eventNotifications) {
      await this.cancelNotification(notification.id);
    }
  }

  /**
   * Get all scheduled notifications
   */
  getScheduledNotifications(): ScheduledNotification[] {
    return [...this.scheduledNotifications];
  }

  /**
   * Get scheduled notifications by type
   */
  getScheduledNotificationsByType(type: ScheduledNotification['type']): ScheduledNotification[] {
    return this.scheduledNotifications.filter(n => n.type === type);
  }

  private async scheduleNotification(notification: ScheduledNotification): Promise<string> {
    try {
      // Check if user has enabled this type of notification
      const preferences = await storageService.getItem('notification_preferences');
      if (!this.shouldSendNotification(notification.type, preferences)) {
        console.log(`Notification type ${notification.type} is disabled`);
        return notification.id;
      }

      // Schedule with system
      const trigger: Notifications.NotificationTriggerInput = {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: notification.scheduledFor,
      };

      await notificationService.scheduleNotification(
        {
          title: notification.title,
          body: notification.body,
          data: notification.data,
          categoryId: notification.type,
        },
        trigger
      );

      // Add to our tracking
      this.scheduledNotifications.push(notification);
      await this.saveScheduledNotifications();

      console.log(`Scheduled notification: ${notification.title} for ${notification.scheduledFor}`);
      return notification.id;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      throw error;
    }
  }

  private shouldSendNotification(type: ScheduledNotification['type'], preferences: any): boolean {
    if (!preferences || !preferences.pushNotifications) {
      return false;
    }

    switch (type) {
      case 'prayer_reminder':
        return preferences.prayerReminders;
      case 'event_reminder':
        return preferences.eventNotifications;
      case 'donation_receipt':
        return preferences.donationReceipts;
      case 'general':
        return preferences.generalUpdates;
      default:
        return false;
    }
  }

  private async saveScheduledNotifications(): Promise<void> {
    try {
      await storageService.setItem('scheduled_notifications', this.scheduledNotifications);
    } catch (error) {
      console.error('Error saving scheduled notifications:', error);
    }
  }

  private async cleanupExpiredNotifications(): Promise<void> {
    const now = new Date();
    const activeNotifications = this.scheduledNotifications.filter(
      n => n.scheduledFor > now || !n.isActive
    );

    if (activeNotifications.length !== this.scheduledNotifications.length) {
      this.scheduledNotifications = activeNotifications;
      await this.saveScheduledNotifications();
      console.log('Cleaned up expired notifications');
    }
  }

  /**
   * Schedule daily prayer reminders
   */
  async scheduleDailyPrayerReminders(times: Date[]): Promise<string[]> {
    const notificationIds: string[] = [];

    for (const time of times) {
      const notification: ScheduledNotification = {
        id: `daily_prayer_${time.getHours()}_${time.getMinutes()}`,
        type: 'prayer_reminder',
        title: 'Time to Pray',
        body: 'Take a moment to connect with God in prayer',
        data: {
          type: 'daily_reminder',
        },
        scheduledFor: time,
        isActive: true,
      };

      // Schedule as repeating daily notification
      try {
        await notificationService.scheduleNotification(
          {
            title: notification.title,
            body: notification.body,
            data: notification.data,
            categoryId: 'prayer',
          },
          {
            type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
            hour: time.getHours(),
            minute: time.getMinutes(),
            repeats: true,
          }
        );

        notificationIds.push(notification.id);
        this.scheduledNotifications.push(notification);
      } catch (error) {
        console.error('Error scheduling daily prayer reminder:', error);
      }
    }

    await this.saveScheduledNotifications();
    return notificationIds;
  }
}

export const notificationScheduler = NotificationScheduler.getInstance();