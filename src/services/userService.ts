import { User, UserRegistrationData, StoredUserData } from '@/utils/userModels';
import { storageService } from './storage';

export interface UserServiceInterface {
  isFirstTimeUser(): Promise<boolean>;
  getCurrentUser(): Promise<User | null>;
  registerUser(registrationData: UserRegistrationData): Promise<User>;
  updateUser(user: User): Promise<void>;
  completeOnboarding(): Promise<void>;
  logout(): Promise<void>;
  initializeApp(): Promise<{ isFirstTime: boolean; user: User | null }>;
}

class UserService implements UserServiceInterface {
  private currentUser: User | null = null;
  private initialized = false;

  async isFirstTimeUser(): Promise<boolean> {
    try {
      return await storageService.isFirstTimeUser();
    } catch (error) {
      console.error('Error checking first time user:', error);
      return true;
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      if (!this.initialized) {
        await this.initializeApp();
      }
      return this.currentUser;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  async registerUser(registrationData: UserRegistrationData): Promise<User> {
    try {
      const user = await storageService.registerUser(registrationData);
      this.currentUser = user;
      return user;
    } catch (error) {
      console.error('Error registering user:', error);
      throw new Error('Failed to register user. Please try again.');
    }
  }

  async updateUser(user: User): Promise<void> {
    try {
      await storageService.updateUser(user);
      this.currentUser = user;
    } catch (error) {
      console.error('Error updating user:', error);
      throw new Error('Failed to update user data. Please try again.');
    }
  }

  async completeOnboarding(): Promise<void> {
    try {
      if (this.currentUser) {
        const updatedUser = {
          ...this.currentUser,
          isFirstTime: false,
        };
        await this.updateUser(updatedUser);
      }
    } catch (error) {
      console.error('Error completing onboarding:', error);
      throw new Error('Failed to complete onboarding. Please try again.');
    }
  }

  async logout(): Promise<void> {
    try {
      await storageService.clearUserData();
      this.currentUser = null;
      this.initialized = false;
    } catch (error) {
      console.error('Error during logout:', error);
      throw new Error('Failed to logout. Please try again.');
    }
  }

  async initializeApp(): Promise<{ isFirstTime: boolean; user: User | null }> {
    try {
      // Perform any necessary migrations
      await storageService.migrateUserDataIfNeeded();

      // Load user data
      const userData = await storageService.getUserData();
      
      if (userData) {
        this.currentUser = userData.user;
        this.initialized = true;
        
        return {
          isFirstTime: userData.user.isFirstTime,
          user: userData.user,
        };
      } else {
        this.currentUser = null;
        this.initialized = true;
        
        return {
          isFirstTime: true,
          user: null,
        };
      }
    } catch (error) {
      console.error('Error initializing app:', error);
      this.initialized = true;
      return {
        isFirstTime: true,
        user: null,
      };
    }
  }

  // Helper methods for user preferences
  async updateUserPreferences(preferences: Partial<User['preferences']>): Promise<void> {
    try {
      if (!this.currentUser) {
        throw new Error('No user logged in');
      }

      const updatedUser = {
        ...this.currentUser,
        preferences: {
          ...this.currentUser.preferences,
          ...preferences,
        },
      };

      await this.updateUser(updatedUser);
    } catch (error) {
      console.error('Error updating user preferences:', error);
      throw new Error('Failed to update preferences. Please try again.');
    }
  }

  // Helper method to check if user data is valid and complete
  isUserDataComplete(user: User | null): boolean {
    if (!user) return false;
    
    return !!(
      user.name &&
      user.phoneNumber &&
      user.city &&
      user.country &&
      user.id
    );
  }

  // Helper method to get user display name
  getUserDisplayName(user: User | null): string {
    if (!user) return 'Guest';
    return user.name || 'User';
  }
}

// Export singleton instance
export const userService = new UserService();