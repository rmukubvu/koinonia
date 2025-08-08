import AsyncStorage from '@react-native-async-storage/async-storage';
import { PrayerRequest, PrayerResponse, PrayerCategory, aiService } from './aiService';
import { PrayerHistory, PrayerStats, calculatePrayerStats, generatePrayerId } from '@/utils/prayerModels';
import { notificationScheduler } from './notificationScheduler';
import { notificationService } from './notificationService';

// Storage keys
const PRAYER_HISTORY_KEY = 'prayer_history';
const PRAYER_FAVORITES_KEY = 'prayer_favorites';
const PRAYER_SETTINGS_KEY = 'prayer_settings';

// Prayer service settings
export interface PrayerServiceSettings {
  enableNotifications: boolean;
  dailyReminderTime?: string;
  enableOfflineMode: boolean;
  autoSavePrayers: boolean;
  shareAnalytics: boolean;
}

// Default settings
const DEFAULT_SETTINGS: PrayerServiceSettings = {
  enableNotifications: true,
  dailyReminderTime: '09:00',
  enableOfflineMode: true,
  autoSavePrayers: true,
  shareAnalytics: false,
};

class PrayerService {
  private prayerHistory: PrayerHistory[] = [];
  private favorites: string[] = [];
  private settings: PrayerServiceSettings = DEFAULT_SETTINGS;
  private isInitialized = false;

  /**
   * Initialize the prayer service
   */
  async initialize(): Promise<void> {
    try {
      await this.loadPrayerHistory();
      await this.loadFavorites();
      await this.loadSettings();
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize prayer service:', error);
      throw new Error('Unable to initialize prayer service');
    }
  }

  /**
   * Submit a prayer request and get AI response
   */
  async submitPrayerRequest(prayerRequest: PrayerRequest): Promise<PrayerResponse> {
    try {
      // Validate the prayer request
      const validation = aiService.validatePrayerRequest(prayerRequest);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      // Generate AI response
      const prayerResponse = await aiService.generatePrayerResponse(prayerRequest);

      // Save to history if auto-save is enabled
      if (this.settings.autoSavePrayers) {
        const prayerHistoryId = await this.savePrayerToHistory(prayerRequest, prayerResponse);
        
        // Schedule prayer reminder if notifications are enabled
        if (this.settings.enableNotifications) {
          await this.schedulePrayerReminder(prayerRequest, prayerHistoryId);
        }
      }

      // Show success notification
      notificationService.showSuccess(
        'Your prayer has been submitted and a response has been generated.',
        'Prayer Submitted'
      );

      return prayerResponse;
    } catch (error) {
      console.error('Failed to submit prayer request:', error);
      throw error;
    }
  }

  /**
   * Save prayer to history
   */
  async savePrayerToHistory(
    prayerRequest: PrayerRequest,
    prayerResponse: PrayerResponse
  ): Promise<string> {
    try {
      const prayerHistoryItem: PrayerHistory = {
        id: generatePrayerId(),
        prayerRequest,
        prayerResponse,
        isFavorite: false,
        isShared: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.prayerHistory.unshift(prayerHistoryItem);
      await this.savePrayerHistory();

      return prayerHistoryItem.id;
    } catch (error) {
      console.error('Failed to save prayer to history:', error);
      throw new Error('Unable to save prayer to history');
    }
  }

  /**
   * Get prayer history
   */
  async getPrayerHistory(limit?: number): Promise<PrayerHistory[]> {
    await this.ensureInitialized();
    
    if (limit) {
      return this.prayerHistory.slice(0, limit);
    }
    
    return [...this.prayerHistory];
  }

  /**
   * Get prayer by ID
   */
  async getPrayerById(id: string): Promise<PrayerHistory | null> {
    await this.ensureInitialized();
    return this.prayerHistory.find(prayer => prayer.id === id) || null;
  }

  /**
   * Get prayers by category
   */
  async getPrayersByCategory(category: PrayerCategory): Promise<PrayerHistory[]> {
    await this.ensureInitialized();
    return this.prayerHistory.filter(prayer => prayer.prayerRequest.category === category);
  }

  /**
   * Get favorite prayers
   */
  async getFavoritePrayers(): Promise<PrayerHistory[]> {
    await this.ensureInitialized();
    return this.prayerHistory.filter(prayer => prayer.isFavorite);
  }

  /**
   * Toggle prayer favorite status
   */
  async togglePrayerFavorite(prayerId: string): Promise<boolean> {
    try {
      await this.ensureInitialized();
      
      const prayer = this.prayerHistory.find(p => p.id === prayerId);
      if (!prayer) {
        throw new Error('Prayer not found');
      }

      prayer.isFavorite = !prayer.isFavorite;
      prayer.updatedAt = new Date();

      // Update favorites list
      if (prayer.isFavorite) {
        if (!this.favorites.includes(prayerId)) {
          this.favorites.push(prayerId);
        }
      } else {
        this.favorites = this.favorites.filter(id => id !== prayerId);
      }

      await this.savePrayerHistory();
      await this.saveFavorites();

      return prayer.isFavorite;
    } catch (error) {
      console.error('Failed to toggle prayer favorite:', error);
      throw new Error('Unable to update prayer favorite status');
    }
  }

  /**
   * Mark prayer as shared
   */
  async markPrayerAsShared(prayerId: string): Promise<void> {
    try {
      await this.ensureInitialized();
      
      const prayer = this.prayerHistory.find(p => p.id === prayerId);
      if (!prayer) {
        throw new Error('Prayer not found');
      }

      prayer.isShared = true;
      prayer.updatedAt = new Date();

      await this.savePrayerHistory();
    } catch (error) {
      console.error('Failed to mark prayer as shared:', error);
      throw new Error('Unable to update prayer sharing status');
    }
  }

  /**
   * Schedule prayer reminder notification
   */
  private async schedulePrayerReminder(
    prayerRequest: PrayerRequest,
    prayerHistoryId: string
  ): Promise<void> {
    try {
      // Schedule reminder for 24 hours later
      const reminderTime = new Date(Date.now() + 24 * 60 * 60 * 1000);
      
      await notificationScheduler.schedulePrayerReminder(
        {
          ...prayerRequest,
          id: prayerHistoryId,
        },
        reminderTime
      );
    } catch (error) {
      console.error('Failed to schedule prayer reminder:', error);
      // Don't throw error as this is not critical
    }
  }

  /**
   * Delete prayer from history
   */
  async deletePrayer(prayerId: string): Promise<void> {
    try {
      await this.ensureInitialized();
      
      this.prayerHistory = this.prayerHistory.filter(prayer => prayer.id !== prayerId);
      this.favorites = this.favorites.filter(id => id !== prayerId);

      await this.savePrayerHistory();
      await this.saveFavorites();
    } catch (error) {
      console.error('Failed to delete prayer:', error);
      throw new Error('Unable to delete prayer');
    }
  }

  /**
   * Clear all prayer history
   */
  async clearPrayerHistory(): Promise<void> {
    try {
      this.prayerHistory = [];
      this.favorites = [];

      await this.savePrayerHistory();
      await this.saveFavorites();
    } catch (error) {
      console.error('Failed to clear prayer history:', error);
      throw new Error('Unable to clear prayer history');
    }
  }

  /**
   * Get prayer statistics
   */
  async getPrayerStats(): Promise<PrayerStats> {
    await this.ensureInitialized();
    return calculatePrayerStats(this.prayerHistory);
  }

  /**
   * Search prayers
   */
  async searchPrayers(query: string): Promise<PrayerHistory[]> {
    await this.ensureInitialized();
    
    const lowercaseQuery = query.toLowerCase();
    
    return this.prayerHistory.filter(prayer => 
      prayer.prayerRequest.request.toLowerCase().includes(lowercaseQuery) ||
      prayer.prayerResponse.generatedPrayer.toLowerCase().includes(lowercaseQuery) ||
      prayer.prayerResponse.encouragement.toLowerCase().includes(lowercaseQuery)
    );
  }

  /**
   * Get prayer service settings
   */
  async getSettings(): Promise<PrayerServiceSettings> {
    await this.ensureInitialized();
    return { ...this.settings };
  }

  /**
   * Update prayer service settings
   */
  async updateSettings(newSettings: Partial<PrayerServiceSettings>): Promise<void> {
    try {
      this.settings = { ...this.settings, ...newSettings };
      await this.saveSettings();
    } catch (error) {
      console.error('Failed to update prayer settings:', error);
      throw new Error('Unable to update prayer settings');
    }
  }

  /**
   * Export prayer history
   */
  async exportPrayerHistory(): Promise<string> {
    await this.ensureInitialized();
    
    const exportData = {
      exportDate: new Date().toISOString(),
      totalPrayers: this.prayerHistory.length,
      prayers: this.prayerHistory.map(prayer => ({
        id: prayer.id,
        category: prayer.prayerRequest.category,
        request: prayer.prayerRequest.request,
        prayer: prayer.prayerResponse.generatedPrayer,
        encouragement: prayer.prayerResponse.encouragement,
        scriptureReferences: prayer.prayerResponse.scriptureReferences,
        isFavorite: prayer.isFavorite,
        createdAt: prayer.createdAt,
      })),
    };

    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Get recent prayer categories
   */
  async getRecentCategories(limit: number = 5): Promise<PrayerCategory[]> {
    await this.ensureInitialized();
    
    const recentPrayers = this.prayerHistory.slice(0, 20);
    const categoryCount: Record<PrayerCategory, number> = {} as Record<PrayerCategory, number>;
    
    recentPrayers.forEach(prayer => {
      const category = prayer.prayerRequest.category;
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });

    return Object.entries(categoryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([category]) => category as PrayerCategory);
  }

  // Private methods

  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }
  }

  private async loadPrayerHistory(): Promise<void> {
    try {
      const historyJson = await AsyncStorage.getItem(PRAYER_HISTORY_KEY);
      if (historyJson) {
        const parsedHistory = JSON.parse(historyJson);
        this.prayerHistory = parsedHistory.map((item: any) => ({
          ...item,
          createdAt: new Date(item.createdAt),
          updatedAt: new Date(item.updatedAt),
        }));
      }
    } catch (error) {
      console.error('Failed to load prayer history:', error);
      this.prayerHistory = [];
    }
  }

  private async savePrayerHistory(): Promise<void> {
    try {
      const historyJson = JSON.stringify(this.prayerHistory);
      await AsyncStorage.setItem(PRAYER_HISTORY_KEY, historyJson);
    } catch (error) {
      console.error('Failed to save prayer history:', error);
      throw error;
    }
  }

  private async loadFavorites(): Promise<void> {
    try {
      const favoritesJson = await AsyncStorage.getItem(PRAYER_FAVORITES_KEY);
      if (favoritesJson) {
        this.favorites = JSON.parse(favoritesJson);
      }
    } catch (error) {
      console.error('Failed to load prayer favorites:', error);
      this.favorites = [];
    }
  }

  private async saveFavorites(): Promise<void> {
    try {
      const favoritesJson = JSON.stringify(this.favorites);
      await AsyncStorage.setItem(PRAYER_FAVORITES_KEY, favoritesJson);
    } catch (error) {
      console.error('Failed to save prayer favorites:', error);
      throw error;
    }
  }

  private async loadSettings(): Promise<void> {
    try {
      const settingsJson = await AsyncStorage.getItem(PRAYER_SETTINGS_KEY);
      if (settingsJson) {
        const parsedSettings = JSON.parse(settingsJson);
        this.settings = { ...DEFAULT_SETTINGS, ...parsedSettings };
      }
    } catch (error) {
      console.error('Failed to load prayer settings:', error);
      this.settings = DEFAULT_SETTINGS;
    }
  }

  private async saveSettings(): Promise<void> {
    try {
      const settingsJson = JSON.stringify(this.settings);
      await AsyncStorage.setItem(PRAYER_SETTINGS_KEY, settingsJson);
    } catch (error) {
      console.error('Failed to save prayer settings:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const prayerService = new PrayerService();
export default prayerService;
