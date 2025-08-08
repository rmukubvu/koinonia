import React from 'react';
import { FlatList, RefreshControl, View, Text, StyleSheet } from 'react-native';
import { Event } from '@/utils/eventModels';
import { EventCard } from './EventCard';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

interface EventListProps {
  events: Event[];
  layout?: 'card' | 'list';
  loading?: boolean;
  refreshing?: boolean;
  hasMore?: boolean;
  error?: string;
  onEventPress: (event: Event) => void;
  onRefresh?: () => void;
  onLoadMore?: () => void;
}

export const EventList: React.FC<EventListProps> = ({
  events,
  layout = 'card',
  loading = false,
  refreshing = false,
  hasMore = false,
  error,
  onEventPress,
  onRefresh,
  onLoadMore,
}) => {
  const renderEvent = ({ item }: { item: Event }) => (
    <EventCard
      event={item}
      layout={layout}
      onPress={onEventPress}
    />
  );

  const renderFooter = () => {
    if (!hasMore) return null;
    
    return (
      <View style={styles.footer}>
        <LoadingSpinner size="small" />
        <Text style={styles.loadingText}>Loading more events...</Text>
      </View>
    );
  };

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="large" />
          <Text style={styles.loadingText}>Loading events...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <EmptyState
          title="Unable to load events"
          message={error}
          icon="⚠️"
          actionText="Try Again"
          onAction={onRefresh}
        />
      );
    }

    return (
      <EmptyState
        title="No events found"
        message="There are no events available at the moment. Check back later for upcoming events."
        icon="📅"
        actionText="Refresh"
        onAction={onRefresh}
      />
    );
  };

  const handleEndReached = () => {
    if (hasMore && !loading && !refreshing && onLoadMore) {
      onLoadMore();
    }
  };

  return (
    <FlatList
      data={events}
      renderItem={renderEvent}
      keyExtractor={(item) => item.id}
      contentContainerStyle={[
        styles.container,
        events.length === 0 && styles.emptyContainer,
      ]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        ) : undefined
      }
      ListEmptyComponent={renderEmpty}
      ListFooterComponent={renderFooter}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.3}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      windowSize={10}
      initialNumToRender={8}
      getItemLayout={
        layout === 'list'
          ? (data, index) => ({
              length: 100, // Approximate height for list items
              offset: 100 * index,
              index,
            })
          : undefined
      }
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
});
