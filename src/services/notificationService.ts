import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { storageService } from './storage';

export interface NotificationData {
  title: string;
  body: string;
  data?: Record<string, any>;
  categoryId?: string;
  sound?: boolean;
  badge?: number;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onPress: () => void;
  };
}

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

class NotificationService {
  private static instance: NotificationService;
  private toastListeners: ((toast: ToastNotification) => void)[] = [];
  private isInitialized = false;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /**
   * Initialize notification service
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Request permissions
      const { status } = await Notifications.requestPermissionsAsync();
      
      if (status !== 'granted') {
        console.warn('Notification permissions not granted');
        return;
      }

      // Configure notification categories
      await this.setupNotificationCategories();

      // Get push token for remote notifications
      const token = await this.getPushToken();
      if (token) {
        await storageService.setItem('pushToken', token);
        console.log('Push token:', token);
      }

      this.isInitialized = true;
      console.log('Notification service initialized');
    } catch (error) {
      console.error('Failed to initialize notification service:', error);
    }
  }

  /**
   * Show local notification
   */
  async showLocalNotification(notification: NotificationData): Promise<string> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          data: notification.data || {},
          sound: notification.sound !== false,
          badge: notification.badge,
          categoryIdentifier: notification.categoryId,
        },
        trigger: null, // Show immediately
      });

      return notificationId;
    } catch (error) {
      console.error('Failed to show local notification:', error);
      throw error;
    }
  }

  /**
   * Schedule notification for later
   */
  async scheduleNotification(
    notification: NotificationData,
    trigger: Notifications.NotificationTriggerInput
  ): Promise<string> {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          data: notification.data || {},
          sound: notification.sound !== false,
          badge: notification.badge,
          categoryIdentifier: notification.categoryId,
        },
        trigger,
      });

      return notificationId;
    } catch (error) {
      console.error('Failed to schedule notification:', error);
      throw error;
    }
  }

  /**
   * Cancel scheduled notification
   */
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Failed to cancel notification:', error);
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Failed to cancel all notifications:', error);
    }
  }

  /**
   * Show toast notification
   */
  showToast(toast: Omit<ToastNotification, 'id'>): void {
    const toastWithId: ToastNotification = {
      ...toast,
      id: Date.now().toString(),
      duration: toast.duration || 3000,
    };

    // Notify all listeners
    this.toastListeners.forEach(listener => listener(toastWithId));
  }

  /**
   * Show success toast
   */
  showSuccess(message: string, title?: string): void {
    this.showToast({
      type: 'success',
      title,
      message,
    });
  }

  /**
   * Show error toast
   */
  showError(message: string, title?: string): void {
    this.showToast({
      type: 'error',
      title,
      message,
      duration: 5000, // Longer duration for errors
    });
  }

  /**
   * Show warning toast
   */
  showWarning(message: string, title?: string): void {
    this.showToast({
      type: 'warning',
      title,
      message,
    });
  }

  /**
   * Show info toast
   */
  showInfo(message: string, title?: string): void {
    this.showToast({
      type: 'info',
      title,
      message,
    });
  }

  /**
   * Subscribe to toast notifications
   */
  onToast(listener: (toast: ToastNotification) => void): () => void {
    this.toastListeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      const index = this.toastListeners.indexOf(listener);
      if (index > -1) {
        this.toastListeners.splice(index, 1);
      }
    };
  }

  /**
   * Get notification settings
   */
  async getNotificationSettings(): Promise<Notifications.NotificationPermissionsStatus> {
    return await Notifications.getPermissionsAsync();
  }

  /**
   * Open notification settings
   */
  async openNotificationSettings(): Promise<void> {
    if (Platform.OS === 'ios') {
      await Notifications.requestPermissionsAsync();
    } else {
      // On Android, we can't directly open notification settings
      // but we can request permissions again
      await Notifications.requestPermissionsAsync();
    }
  }

  private async getPushToken(): Promise<string | null> {
    try {
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
      });
      return token.data;
    } catch (error) {
      console.error('Failed to get push token:', error);
      return null;
    }
  }

  private async setupNotificationCategories(): Promise<void> {
    try {
      await Notifications.setNotificationCategoryAsync('prayer', [
        {
          identifier: 'view',
          buttonTitle: 'View',
          options: { opensAppToForeground: true },
        },
        {
          identifier: 'dismiss',
          buttonTitle: 'Dismiss',
          options: { opensAppToForeground: false },
        },
      ]);

      await Notifications.setNotificationCategoryAsync('event', [
        {
          identifier: 'register',
          buttonTitle: 'Register',
          options: { opensAppToForeground: true },
        },
        {
          identifier: 'remind',
          buttonTitle: 'Remind Me',
          options: { opensAppToForeground: false },
        },
      ]);

      await Notifications.setNotificationCategoryAsync('donation', [
        {
          identifier: 'donate',
          buttonTitle: 'Donate Now',
          options: { opensAppToForeground: true },
        },
      ]);
    } catch (error) {
      console.error('Failed to setup notification categories:', error);
    }
  }
}

export const notificationService = NotificationService.getInstance();