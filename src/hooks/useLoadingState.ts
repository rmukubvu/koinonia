import { useState, useCallback } from 'react';
import { notificationService } from '../services/notificationService';

export interface LoadingState {
  [key: string]: boolean;
}

export const useLoadingState = (initialState: LoadingState = {}) => {
  const [loadingStates, setLoadingStates] = useState<LoadingState>(initialState);

  const setLoading = useCallback((key: string, loading: boolean) => {
    setLoadingStates(prev => ({
      ...prev,
      [key]: loading,
    }));
  }, []);

  const isLoading = useCallback((key: string): boolean => {
    return loadingStates[key] || false;
  }, [loadingStates]);

  const isAnyLoading = useCallback((): boolean => {
    return Object.values(loadingStates).some(loading => loading);
  }, [loadingStates]);

  const withLoading = useCallback(
    <T extends any[], R>(
      key: string,
      asyncFn: (...args: T) => Promise<R>,
      options?: {
        successMessage?: string;
        errorMessage?: string;
        showSuccessToast?: boolean;
        showErrorToast?: boolean;
      }
    ) => {
      return async (...args: T): Promise<R | null> => {
        setLoading(key, true);
        
        try {
          const result = await asyncFn(...args);
          
          if (options?.showSuccessToast && options?.successMessage) {
            notificationService.showSuccess(options.successMessage);
          }
          
          return result;
        } catch (error) {
          console.error(`Error in ${key}:`, error);
          
          if (options?.showErrorToast !== false) {
            const errorMessage = options?.errorMessage || 
              `Failed to ${key.replace(/([A-Z])/g, ' $1').toLowerCase()}`;
            notificationService.showError(errorMessage);
          }
          
          return null;
        } finally {
          setLoading(key, false);
        }
      };
    },
    [setLoading]
  );

  const clearAllLoading = useCallback(() => {
    setLoadingStates({});
  }, []);

  return {
    loadingStates,
    setLoading,
    isLoading,
    isAnyLoading,
    withLoading,
    clearAllLoading,
  };
};