import { Alert } from 'react-native';

export interface ErrorReport {
  message: string;
  stack?: string;
  componentStack?: string;
  timestamp: string;
  userId?: string;
  context?: Record<string, any>;
}

export interface ApiError {
  status: number;
  message: string;
  code?: string;
  details?: any;
}

export class ErrorService {
  private static instance: ErrorService;
  private errorQueue: ErrorReport[] = [];
  private isOnline = true;

  static getInstance(): ErrorService {
    if (!ErrorService.instance) {
      ErrorService.instance = new ErrorService();
    }
    return ErrorService.instance;
  }

  /**
   * Log an error for crash reporting
   */
  logError(error: Error | string, context?: Record<string, any>): void {
    const errorReport: ErrorReport = {
      message: typeof error === 'string' ? error : error.message,
      stack: typeof error === 'object' ? error.stack : undefined,
      timestamp: new Date().toISOString(),
      context,
    };

    console.error('Error logged:', errorReport);

    // Queue error for reporting
    this.errorQueue.push(errorReport);

    // Try to send immediately if online
    if (this.isOnline) {
      this.flushErrorQueue();
    }
  }

  /**
   * Handle API errors with user-friendly messages
   */
  handleApiError(error: any): string {
    console.error('API Error:', error);

    // Log the error
    this.logError(error, { type: 'api_error' });

    // Return user-friendly message based on error type
    if (error?.status) {
      switch (error.status) {
        case 400:
          return 'Invalid request. Please check your input and try again.';
        case 401:
          return 'Authentication failed. Please log in again.';
        case 403:
          return 'You don\'t have permission to perform this action.';
        case 404:
          return 'The requested resource was not found.';
        case 429:
          return 'Too many requests. Please wait a moment and try again.';
        case 500:
          return 'Server error. Please try again later.';
        case 503:
          return 'Service temporarily unavailable. Please try again later.';
        default:
          return 'An unexpected error occurred. Please try again.';
      }
    }

    // Network errors
    if (error?.message?.includes('Network')) {
      return 'Network error. Please check your internet connection.';
    }

    if (error?.message?.includes('timeout')) {
      return 'Request timed out. Please try again.';
    }

    // Generic error message
    return 'Something went wrong. Please try again.';
  }

  /**
   * Show user-friendly error alert
   */
  showErrorAlert(title: string, message: string, onRetry?: () => void): void {
    const buttons: any[] = [
      { text: 'OK', style: 'default' as const },
    ];

    if (onRetry) {
      buttons.unshift({
        text: 'Retry',
        style: 'default' as const,
        onPress: onRetry,
      });
    }

    Alert.alert(title, message, buttons);
  }

  /**
   * Show error toast notification
   */
  showErrorToast(message: string, title?: string): void {
    // Import notification service dynamically to avoid circular dependencies
    import('./notificationService').then(({ notificationService }) => {
      notificationService.showError(message, title);
    });
  }

  /**
   * Show success toast notification
   */
  showSuccessToast(message: string, title?: string): void {
    // Import notification service dynamically to avoid circular dependencies
    import('./notificationService').then(({ notificationService }) => {
      notificationService.showSuccess(message, title);
    });
  }

  /**
   * Create retry mechanism for failed operations
   */
  async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        console.warn(`Attempt ${attempt} failed:`, error);
        
        if (attempt === maxRetries) {
          this.logError(lastError, { 
            type: 'retry_exhausted',
            attempts: maxRetries 
          });
          break;
        }

        // Wait before retrying
        await this.delay(delay * attempt);
      }
    }

    throw lastError!;
  }

  /**
   * Set network status for error reporting
   */
  setNetworkStatus(isOnline: boolean): void {
    this.isOnline = isOnline;
    
    if (isOnline && this.errorQueue.length > 0) {
      this.flushErrorQueue();
    }
  }

  /**
   * Get user-friendly error message for common scenarios
   */
  getErrorMessage(error: any, context?: string): string {
    if (typeof error === 'string') {
      return error;
    }

    if (error?.response) {
      return this.handleApiError(error.response);
    }

    if (error?.message) {
      // Handle specific error types
      if (error.message.includes('Network')) {
        return 'Please check your internet connection and try again.';
      }
      
      if (error.message.includes('timeout')) {
        return 'The request took too long. Please try again.';
      }

      if (context) {
        return `Failed to ${context}. ${error.message}`;
      }

      return error.message;
    }

    return context 
      ? `Failed to ${context}. Please try again.`
      : 'An unexpected error occurred. Please try again.';
  }

  private async flushErrorQueue(): Promise<void> {
    if (this.errorQueue.length === 0) return;

    try {
      // In a real app, send errors to crash reporting service
      // await crashReportingService.sendErrors(this.errorQueue);
      
      console.log(`Flushed ${this.errorQueue.length} errors to reporting service`);
      this.errorQueue = [];
    } catch (error) {
      console.error('Failed to flush error queue:', error);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const errorService = ErrorService.getInstance();