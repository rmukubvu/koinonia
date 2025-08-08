import React, { useCallback } from 'react';
import {
  FlatList,
  View,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Text,
} from 'react-native';
import { VideoCard } from './VideoCard';
import { Video } from '@/utils/videoModels';
import { EmptyState, LoadingSpinner } from '@/components';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

interface VideoListProps {
  videos: Video[];
  layout: 'grid' | 'list';
  loading: boolean;
  refreshing: boolean;
  hasMore: boolean;
  onVideoPress: (video: Video) => void;
  onRefresh: () => void;
  onLoadMore: () => void;
  error?: string;
}

export const VideoList: React.FC<VideoListProps> = ({
  videos,
  layout,
  loading,
  refreshing,
  hasMore,
  onVideoPress,
  onRefresh,
  onLoadMore,
  error,
}) => {
  const renderVideo = useCallback(({ item }: { item: Video }) => (
    <VideoCard
      video={item}
      onPress={onVideoPress}
      layout={layout}
    />
  ), [layout, onVideoPress]);

  const renderFooter = useCallback(() => {
    if (!hasMore) return null;
    
    if (loading && videos.length > 0) {
      return (
        <View style={styles.footerLoader}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading more videos...</Text>
        </View>
      );
    }
    
    return null;
  }, [loading, hasMore, videos.length]);

  const renderEmpty = useCallback(() => {
    if (loading && videos.length === 0) {
      return <LoadingSpinner message="Loading videos..." />;
    }
    
    if (error) {
      return (
        <EmptyState
          title="Something went wrong"
          message={error}
          icon="⚠️"
          actionText="Try Again"
          onAction={onRefresh}
        />
      );
    }
    
    return (
      <EmptyState
        title="No videos found"
        message="We couldn't find any videos matching your criteria. Try adjusting your filters or check back later."
        icon="🎥"
        actionText="Refresh"
        onAction={onRefresh}
      />
    );
  }, [loading, videos.length, error, onRefresh]);

  const handleEndReached = useCallback(() => {
    if (!loading && hasMore) {
      onLoadMore();
    }
  }, [loading, hasMore, onLoadMore]);

  const getItemLayout = useCallback((data: any, index: number) => {
    if (layout === 'grid') {
      const ITEM_HEIGHT = 200; // Approximate height for grid items
      return {
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * Math.floor(index / 2),
        index,
      };
    } else {
      const ITEM_HEIGHT = 110; // Approximate height for list items
      return {
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index,
      };
    }
  }, [layout]);

  return (
    <FlatList
      data={videos}
      renderItem={renderVideo}
      keyExtractor={(item) => item.id}
      numColumns={layout === 'grid' ? 2 : 1}
      key={layout} // Force re-render when layout changes
      contentContainerStyle={[
        styles.container,
        layout === 'grid' && styles.gridContainer,
      ]}
      columnWrapperStyle={layout === 'grid' ? styles.gridRow : undefined}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={COLORS.primary}
          colors={[COLORS.primary]}
        />
      }
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.5}
      ListFooterComponent={renderFooter}
      ListEmptyComponent={renderEmpty}
      getItemLayout={getItemLayout}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      windowSize={10}
      initialNumToRender={6}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.md,
    flexGrow: 1,
  },
  gridContainer: {
    alignItems: 'flex-start',
  },
  gridRow: {
    justifyContent: 'space-between',
    paddingHorizontal: 0,
  },
  footerLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
});