import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  User, 
  StoredUserData, 
  UserRegistrationData, 
  createUserFromRegistration,
  isValidStoredUserData 
} from '@/utils/userModels';
import { APP_NAME } from '@/utils/constants';

// Storage keys
export const STORAGE_KEYS = {
  USER_DATA: '@koinonia_user_data',
  FIRST_TIME_USER: '@koinonia_first_time',
  VIDEO_CACHE: '@koinonia_video_cache',
  PRAYER_HISTORY: '@koinonia_prayer_history',
  DONATION_HISTORY: '@koinonia_donation_history',
  APP_VERSION: '@koinonia_app_version',
} as const;

export const storageService = {
  // Generic storage methods
  async setItem<T>(key: string, value: T): Promise<void> {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
      console.error('Error storing data:', error);
      throw error;
    }
  },

  async getItem<T>(key: string): Promise<T | null> {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error('Error retrieving data:', error);
      return null;
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing data:', error);
      throw error;
    }
  },

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  },

  // User-specific storage methods
  async isFirstTimeUser(): Promise<boolean> {
    try {
      const userData = await this.getUserData();
      return userData === null;
    } catch (error) {
      console.error('Error checking first time user:', error);
      return true; // Default to first time if error
    }
  },

  async getUserData(): Promise<StoredUserData | null> {
    try {
      const data = await this.getItem<any>(STORAGE_KEYS.USER_DATA);
      
      if (!data) {
        return null;
      }

      // Parse dates from stored strings
      const parsedData = {
        ...data,
        user: {
          ...data.user,
          registrationDate: new Date(data.user.registrationDate),
        },
        lastLoginDate: new Date(data.lastLoginDate),
      };

      // Validate the data structure
      if (!isValidStoredUserData(parsedData)) {
        console.warn('Invalid user data structure found, clearing storage');
        await this.removeItem(STORAGE_KEYS.USER_DATA);
        return null;
      }

      return parsedData;
    } catch (error) {
      console.error('Error retrieving user data:', error);
      return null;
    }
  },

  async saveUserData(user: User): Promise<void> {
    try {
      const appVersion = await this.getAppVersion();
      const storedData: StoredUserData = {
        user,
        lastLoginDate: new Date(),
        appVersion,
      };

      await this.setItem(STORAGE_KEYS.USER_DATA, storedData);
    } catch (error) {
      console.error('Error saving user data:', error);
      throw error;
    }
  },

  async registerUser(registrationData: UserRegistrationData): Promise<User> {
    try {
      const user = createUserFromRegistration(registrationData);
      await this.saveUserData(user);
      return user;
    } catch (error) {
      console.error('Error registering user:', error);
      throw error;
    }
  },

  async updateUser(updatedUser: User): Promise<void> {
    try {
      await this.saveUserData(updatedUser);
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  },

  async markUserAsReturning(): Promise<void> {
    try {
      const userData = await this.getUserData();
      if (userData) {
        const updatedUser = {
          ...userData.user,
          isFirstTime: false,
        };
        await this.saveUserData(updatedUser);
      }
    } catch (error) {
      console.error('Error marking user as returning:', error);
      throw error;
    }
  },

  async clearUserData(): Promise<void> {
    try {
      await this.removeItem(STORAGE_KEYS.USER_DATA);
    } catch (error) {
      console.error('Error clearing user data:', error);
      throw error;
    }
  },

  async getAppVersion(): Promise<string> {
    try {
      // In a real app, this would come from app.json or package.json
      return '1.0.0';
    } catch (error) {
      console.error('Error getting app version:', error);
      return '1.0.0';
    }
  },

  // Migration and maintenance methods
  async migrateUserDataIfNeeded(): Promise<void> {
    try {
      const userData = await this.getUserData();
      if (!userData) return;

      const currentVersion = await this.getAppVersion();
      
      // If versions don't match, perform any necessary migrations
      if (userData.appVersion !== currentVersion) {
        console.log(`Migrating user data from ${userData.appVersion} to ${currentVersion}`);
        
        // Update the version
        const updatedData: StoredUserData = {
          ...userData,
          appVersion: currentVersion,
        };
        
        await this.setItem(STORAGE_KEYS.USER_DATA, updatedData);
      }
    } catch (error) {
      console.error('Error during user data migration:', error);
    }
  },
};