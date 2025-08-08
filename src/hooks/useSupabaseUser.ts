import { useState, useEffect } from 'react';
import { User, UserRegistrationData } from '../utils/userModels';
import { supabaseUserService } from '../services/supabaseUserService';
import { errorService } from '../services/errorService';

export interface UseSupabaseUserReturn {
  user: User | null;
  isFirstTime: boolean;
  isLoading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<User | null>;
  signUp: (userData: UserRegistrationData) => Promise<User | null>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<User | null>;
  updatePushToken: (token: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useSupabaseUser = (): UseSupabaseUserReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [isFirstTime, setIsFirstTime] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initializeUser();
  }, []);

  const initializeUser = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Initialize the user service
      await supabaseUserService.initialize();

      // Get current user
      const currentUser = supabaseUserService.getCurrentUser();
      setUser(currentUser);

      // Check if first time user
      const firstTime = await supabaseUserService.isFirstTimeUser();
      setIsFirstTime(firstTime);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize user';
      setError(errorMessage);
      errorService.logError(err as Error, { type: 'user_initialization_error' });
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string): Promise<User | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const user = await supabaseUserService.signInUser(email, password);
      setUser(user);
      setIsFirstTime(false);

      return user;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Sign in failed';
      setError(errorMessage);
      errorService.logError(err as Error, { type: 'sign_in_error', email });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (userData: UserRegistrationData): Promise<User | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const user = await supabaseUserService.registerUser(userData);
      setUser(user);
      setIsFirstTime(false);

      return user;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Registration failed';
      setError(errorMessage);
      errorService.logError(err as Error, { 
        type: 'registration_error', 
        email: userData.email 
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      await supabaseUserService.signOutUser();
      setUser(null);
      setIsFirstTime(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Sign out failed';
      setError(errorMessage);
      errorService.logError(err as Error, { type: 'sign_out_error' });
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<User>): Promise<User | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const updatedUser = await supabaseUserService.updateUserProfile(updates);
      setUser(updatedUser);

      return updatedUser;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Profile update failed';
      setError(errorMessage);
      errorService.logError(err as Error, { type: 'profile_update_error' });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const updatePushToken = async (token: string): Promise<void> => {
    try {
      await supabaseUserService.updatePushToken(token);
    } catch (err) {
      // Don't set error state for push token updates as they're not critical
      errorService.logError(err as Error, { type: 'push_token_update_error' });
    }
  };

  const deleteAccount = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      await supabaseUserService.deleteUserAccount();
      setUser(null);
      setIsFirstTime(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Account deletion failed';
      setError(errorMessage);
      errorService.logError(err as Error, { type: 'account_deletion_error' });
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUser = async (): Promise<void> => {
    await initializeUser();
  };

  return {
    user,
    isFirstTime,
    isLoading,
    error,
    signIn,
    signUp,
    signOut,
    updateProfile,
    updatePushToken,
    deleteAccount,
    refreshUser,
  };
};