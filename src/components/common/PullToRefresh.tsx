import React, { useCallback } from 'react';
import { RefreshControl, ScrollView, ScrollViewProps } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

interface PullToRefreshProps extends ScrollViewProps {
  onRefresh: () => Promise<void> | void;
  refreshing: boolean;
  children: React.ReactNode;
}

export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  onRefresh,
  refreshing,
  children,
  ...scrollViewProps
}) => {
  const { colors } = useTheme();

  const handleRefresh = useCallback(async () => {
    await onRefresh();
  }, [onRefresh]);

  return (
    <ScrollView
      {...scrollViewProps}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
          progressBackgroundColor={colors.surface}
          progressViewOffset={0}
        />
      }
    >
      {children}
    </ScrollView>
  );
};
