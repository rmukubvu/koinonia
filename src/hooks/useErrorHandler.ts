import { useCallback } from 'react';
import { errorService } from '../services/errorService';

export interface UseErrorHandlerOptions {
  showAlert?: boolean;
  context?: string;
  onError?: (error: any) => void;
}

export const useErrorHandler = (options: UseErrorHandlerOptions = {}) => {
  const { showAlert = true, context, onError } = options;

  const handleError = useCallback((error: any, customContext?: string) => {
    const errorContext = customContext || context;
    const errorMessage = errorService.getErrorMessage(error, errorContext);

    // Log the error
    errorService.logError(error, { context: errorContext });

    // Show alert if requested
    if (showAlert) {
      errorService.showErrorAlert(
        'Error',
        errorMessage
      );
    }

    // Call custom error handler
    if (onError) {
      onError(error);
    }

    return errorMessage;
  }, [showAlert, context, onError]);

  const handleApiError = useCallback((error: any, customContext?: string) => {
    const errorContext = customContext || context;
    const errorMessage = errorService.handleApiError(error);

    // Call custom error handler
    if (onError) {
      onError(error);
    }

    return errorMessage;
  }, [context, onError]);

  const withErrorHandling = useCallback(
    <T extends any[], R>(
      fn: (...args: T) => Promise<R>,
      customContext?: string
    ) => {
      return async (...args: T): Promise<R | null> => {
        try {
          return await fn(...args);
        } catch (error) {
          handleError(error, customContext);
          return null;
        }
      };
    },
    [handleError]
  );

  const withRetry = useCallback(
    <T>(
      operation: () => Promise<T>,
      maxRetries: number = 3,
      customContext?: string
    ): Promise<T | null> => {
      return errorService.withRetry(operation, maxRetries)
        .catch(error => {
          handleError(error, customContext);
          return null;
        });
    },
    [handleError]
  );

  return {
    handleError,
    handleApiError,
    withErrorHandling,
    withRetry,
  };
};