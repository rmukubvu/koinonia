import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';
import { SkeletonLoader } from './SkeletonLoader';

interface AsyncContentProps {
  loading?: boolean;
  error?: any;
  data?: any;
  children: React.ReactNode;
  onRetry?: () => void;
  loadingComponent?: React.ReactNode;
  errorComponent?: React.ReactNode;
  emptyComponent?: React.ReactNode;
  emptyMessage?: string;
  errorTitle?: string;
  showSkeleton?: boolean;
  skeletonCount?: number;
}

export const AsyncContent: React.FC<AsyncContentProps> = ({
  loading = false,
  error,
  data,
  children,
  onRetry,
  loadingComponent,
  errorComponent,
  emptyComponent,
  emptyMessage = 'No data available',
  errorTitle = 'Something went wrong',
  showSkeleton = false,
  skeletonCount = 3,
}) => {
  // Show loading state
  if (loading) {
    if (loadingComponent) {
      return <>{loadingComponent}</>;
    }

    if (showSkeleton) {
      return (
        <View style={styles.container}>
          {Array.from({ length: skeletonCount }).map((_, index) => (
            <SkeletonLoader key={index} style={styles.skeletonItem} />
          ))}
        </View>
      );
    }

    return (
      <View style={styles.loadingContainer}>
        <LoadingSpinner />
      </View>
    );
  }

  // Show error state
  if (error) {
    if (errorComponent) {
      return <>{errorComponent}</>;
    }

    const errorMessage = typeof error === 'string' 
      ? error 
      : error?.message || 'An unexpected error occurred';

    return (
      <ErrorMessage
        title={errorTitle}
        message={errorMessage}
        onRetry={onRetry}
        style={styles.errorContainer}
      />
    );
  }

  // Show empty state
  if (!data || (Array.isArray(data) && data.length === 0)) {
    if (emptyComponent) {
      return <>{emptyComponent}</>;
    }

    return (
      <View style={styles.emptyContainer}>
        <ErrorMessage
          title="No Data"
          message={emptyMessage}
          onRetry={onRetry}
          retryText="Refresh"
          variant="inline"
        />
      </View>
    );
  }

  // Show content
  return <>{children}</>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorContainer: {
    margin: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  skeletonItem: {
    marginBottom: 12,
  },
});