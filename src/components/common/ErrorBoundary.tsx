import React, { Component, ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StyledButton } from '../styled/StyledButton';
import { StyledText } from '../styled/StyledText';
import { StyledCard } from '../styled/StyledCard';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Log error for crash reporting
    this.logError(error, errorInfo);
  }

  private logError = (error: Error, errorInfo: React.ErrorInfo) => {
    // In a real app, you would send this to a crash reporting service
    // like Sentry, Crashlytics, or Bugsnag
    const errorReport = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
    };

    console.error('Error Report:', errorReport);
    
    // TODO: Send to crash reporting service
    // crashReportingService.logError(errorReport);
  };

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View style={styles.container}>
          <StyledCard style={styles.errorCard}>
            <StyledText variant="h2" style={styles.title}>
              Oops! Something went wrong
            </StyledText>
            
            <StyledText variant="body" style={styles.message}>
              We're sorry, but something unexpected happened. Please try again.
            </StyledText>

            {__DEV__ && this.state.error && (
              <View style={styles.debugInfo}>
                <StyledText variant="caption" style={styles.debugTitle}>
                  Debug Info:
                </StyledText>
                <Text style={styles.debugText}>
                  {this.state.error.message}
                </Text>
              </View>
            )}

            <StyledButton
              title="Try Again"
              onPress={this.handleRetry}
              style={styles.retryButton}
            />
          </StyledCard>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  errorCard: {
    padding: 24,
    alignItems: 'center',
    maxWidth: 400,
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
    color: '#e74c3c',
  },
  message: {
    textAlign: 'center',
    marginBottom: 24,
    color: '#666',
  },
  debugInfo: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    width: '100%',
  },
  debugTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  debugText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#666',
  },
  retryButton: {
    minWidth: 120,
  },
});