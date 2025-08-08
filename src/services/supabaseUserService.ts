import { supabase, supabaseHelpers } from './supabase';
import { User, UserRegistrationData } from '../utils/userModels';
import { notificationService } from './notificationService';

export interface SupabaseUser {
  id: string;
  email: string;
  name: string;
  phone?: string;
  city?: string;
  country?: string;
  expo_push_token?: string;
  created_at: string;
  updated_at: string;
}

class SupabaseUserService {
  private currentUser: User | null = null;

  /**
   * Initialize the user service
   */
  async initialize(): Promise<void> {
    try {
      // Check if user is already signed in
      const { data: { user } } = await supabaseHelpers.getCurrentUser();
      
      if (user) {
        // Get user profile from database
        const profile = await this.getUserProfile(user.id);
        if (profile) {
          this.currentUser = this.mapSupabaseUserToUser(profile);
        }
      }

      // Listen for auth state changes
      supabaseHelpers.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const profile = await this.getUserProfile(session.user.id);
          if (profile) {
            this.currentUser = this.mapSupabaseUserToUser(profile);
          }
        } else if (event === 'SIGNED_OUT') {
          this.currentUser = null;
        }
      });
    } catch (error) {
      console.error('Failed to initialize user service:', error);
    }
  }

  /**
   * Register a new user
   */
  async registerUser(userData: UserRegistrationData): Promise<User> {
    try {
      // Create auth user
      const { data: authData, error: authError } = await supabaseHelpers.signUpWithEmail(
        userData.email,
        userData.password || 'temp_password_' + Date.now(), // Generate temp password if not provided
        {
          name: userData.name,
          phone: userData.phone,
          city: userData.city,
          country: userData.country,
        }
      );

      if (authError) {
        throw new Error(`Registration failed: ${authError.message}`);
      }

      if (!authData.user) {
        throw new Error('User creation failed');
      }

      // Create user profile in database
      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: userData.email,
          name: userData.name,
          phone: userData.phone,
          city: userData.city,
          country: userData.country,
        })
        .select()
        .single();

      if (profileError) {
        throw new Error(`Profile creation failed: ${profileError.message}`);
      }

      const user = this.mapSupabaseUserToUser(profileData);
      this.currentUser = user;

      // Show success notification
      notificationService.showSuccess(
        `Welcome to Koinonia Global, ${user.name}!`,
        'Registration Successful'
      );

      return user;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Sign in user
   */
  async signInUser(email: string, password: string): Promise<User> {
    try {
      const { data, error } = await supabaseHelpers.signInWithEmail(email, password);

      if (error) {
        throw new Error(`Sign in failed: ${error.message}`);
      }

      if (!data.user) {
        throw new Error('Sign in failed');
      }

      // Get user profile
      const profile = await this.getUserProfile(data.user.id);
      if (!profile) {
        throw new Error('User profile not found');
      }

      const user = this.mapSupabaseUserToUser(profile);
      this.currentUser = user;

      notificationService.showSuccess(
        `Welcome back, ${user.name}!`,
        'Sign In Successful'
      );

      return user;
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  }

  /**
   * Sign out user
   */
  async signOutUser(): Promise<void> {
    try {
      const { error } = await supabaseHelpers.signOut();
      
      if (error) {
        throw new Error(`Sign out failed: ${error.message}`);
      }

      this.currentUser = null;
      
      notificationService.showSuccess('You have been signed out successfully');
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  }

  /**
   * Get current user
   */
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  /**
   * Update user profile
   */
  async updateUserProfile(updates: Partial<User>): Promise<User> {
    try {
      if (!this.currentUser) {
        throw new Error('No user signed in');
      }

      const { data, error } = await supabase
        .from('users')
        .update({
          name: updates.name,
          phone: updates.phone,
          city: updates.city,
          country: updates.country,
          updated_at: new Date().toISOString(),
        })
        .eq('id', this.currentUser.id)
        .select()
        .single();

      if (error) {
        throw new Error(`Profile update failed: ${error.message}`);
      }

      const updatedUser = this.mapSupabaseUserToUser(data);
      this.currentUser = updatedUser;

      notificationService.showSuccess('Profile updated successfully');

      return updatedUser;
    } catch (error) {
      console.error('Profile update error:', error);
      throw error;
    }
  }

  /**
   * Update push notification token
   */
  async updatePushToken(token: string): Promise<void> {
    try {
      if (!this.currentUser) {
        console.warn('No user signed in, cannot update push token');
        return;
      }

      const { error } = await supabase
        .from('users')
        .update({
          expo_push_token: token,
          updated_at: new Date().toISOString(),
        })
        .eq('id', this.currentUser.id);

      if (error) {
        throw new Error(`Push token update failed: ${error.message}`);
      }

      console.log('Push token updated successfully');
    } catch (error) {
      console.error('Push token update error:', error);
      // Don't throw error as this is not critical
    }
  }

  /**
   * Delete user account
   */
  async deleteUserAccount(): Promise<void> {
    try {
      if (!this.currentUser) {
        throw new Error('No user signed in');
      }

      // Delete user profile (auth user will be deleted automatically via RLS)
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', this.currentUser.id);

      if (error) {
        throw new Error(`Account deletion failed: ${error.message}`);
      }

      // Sign out
      await this.signOutUser();

      notificationService.showSuccess('Account deleted successfully');
    } catch (error) {
      console.error('Account deletion error:', error);
      throw error;
    }
  }

  /**
   * Check if user is first time user
   */
  async isFirstTimeUser(): Promise<boolean> {
    try {
      const { data: { user } } = await supabaseHelpers.getCurrentUser();
      
      if (!user) {
        return true; // No user signed in, so it's a first time user
      }

      // Check if user has completed onboarding
      const { data, error } = await supabase
        .from('users')
        .select('created_at')
        .eq('id', user.id)
        .single();

      if (error || !data) {
        return true;
      }

      // Consider user as first time if account was created less than 5 minutes ago
      const createdAt = new Date(data.created_at);
      const now = new Date();
      const diffInMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);

      return diffInMinutes < 5;
    } catch (error) {
      console.error('Error checking first time user:', error);
      return true;
    }
  }

  /**
   * Get user profile from database
   */
  private async getUserProfile(userId: string): Promise<SupabaseUser | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching user profile:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  }

  /**
   * Map Supabase user to app User model
   */
  private mapSupabaseUserToUser(supabaseUser: SupabaseUser): User {
    return {
      id: supabaseUser.id,
      name: supabaseUser.name,
      email: supabaseUser.email,
      phone: supabaseUser.phone,
      city: supabaseUser.city,
      country: supabaseUser.country,
      isFirstTime: false, // Will be determined by isFirstTimeUser method
      registrationDate: new Date(supabaseUser.created_at),
      preferences: {
        notifications: {
          events: true,
          prayers: true,
          donations: true,
          general: true,
        },
        theme: 'auto' as const,
        language: 'en',
      },
    };
  }
}

export const supabaseUserService = new SupabaseUserService();