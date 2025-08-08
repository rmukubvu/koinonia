import { useState, useEffect, useCallback } from 'react';
import { User, UserRegistrationData } from '@/utils/userModels';
import { userService } from '@/services/userService';

export interface UseUserReturn {
  user: User | null;
  isFirstTime: boolean;
  isLoading: boolean;
  error: string | null;
  registerUser: (data: UserRegistrationData) => Promise<void>;
  updateUser: (user: User) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

export const useUser = (): UseUserReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [isFirstTime, setIsFirstTime] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize user data on hook mount
  useEffect(() => {
    initializeUser();
  }, []);

  const initializeUser = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const { isFirstTime: firstTime, user: userData } = await userService.initializeApp();
      
      setUser(userData);
      setIsFirstTime(firstTime);
    } catch (err) {
      console.error('Error initializing user:', err);
      setError('Failed to load user data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const registerUser = useCallback(async (data: UserRegistrationData) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const newUser = await userService.registerUser(data);
      setUser(newUser);
      setIsFirstTime(false);
    } catch (err) {
      console.error('Error registering user:', err);
      setError(err instanceof Error ? err.message : 'Failed to register user');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateUser = useCallback(async (updatedUser: User) => {
    try {
      setIsLoading(true);
      setError(null);
      
      await userService.updateUser(updatedUser);
      setUser(updatedUser);
    } catch (err) {
      console.error('Error updating user:', err);
      setError(err instanceof Error ? err.message : 'Failed to update user');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const completeOnboarding = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      await userService.completeOnboarding();
      
      // Refresh user data to get updated isFirstTime status
      const currentUser = await userService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        setIsFirstTime(currentUser.isFirstTime);
      }
    } catch (err) {
      console.error('Error completing onboarding:', err);
      setError(err instanceof Error ? err.message : 'Failed to complete onboarding');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      await userService.logout();
      setUser(null);
      setIsFirstTime(true);
    } catch (err) {
      console.error('Error during logout:', err);
      setError(err instanceof Error ? err.message : 'Failed to logout');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      setError(null);
      
      const currentUser = await userService.getCurrentUser();
      setUser(currentUser);
      
      if (currentUser) {
        setIsFirstTime(currentUser.isFirstTime);
      }
    } catch (err) {
      console.error('Error refreshing user:', err);
      setError('Failed to refresh user data');
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    isFirstTime,
    isLoading,
    error,
    registerUser,
    updateUser,
    completeOnboarding,
    logout,
    refreshUser,
    clearError,
  };
};