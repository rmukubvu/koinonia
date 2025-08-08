import React, { useState, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainTabScreenProps } from '@/navigation/types';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { SearchBar } from '@/components/common/SearchBar';
import { AsyncContent } from '@/components/common/AsyncContent';
import { EventList, CategoryFilter } from '@/components/events';
import { useGetEventsQuery, useSearchEventsQuery } from '@/store/api/eventsApi';
import { Event } from '@/utils/eventModels';
import { COLORS, SPACING } from '@/utils/constants';

type EventsScreenProps = MainTabScreenProps<'Events'>;

export const EventsScreen: React.FC<EventsScreenProps> = ({ navigation }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [layout, setLayout] = useState<'card' | 'list'>('card');
  const [currentPage, setCurrentPage] = useState(1);

  // Use different queries based on whether we're searching or not
  const {
    data: eventsData,
    isLoading: eventsLoading,
    error: eventsError,
    refetch: refetchEvents,
    isFetching: eventsRefreshing,
  } = useGetEventsQuery(
    {
      filter: {
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        status: 'upcoming',
      },
      pagination: { page: currentPage, limit: 20 },
    },
    { skip: searchQuery.length > 0 }
  );

  const {
    data: searchResults,
    isLoading: searchLoading,
    error: searchError,
  } = useSearchEventsQuery(
    { query: searchQuery, category: selectedCategory !== 'all' ? selectedCategory : undefined },
    { skip: searchQuery.length === 0 }
  );

  // Determine which data to use
  const isSearching = searchQuery.length > 0;
  const events = isSearching ? searchResults || [] : eventsData?.events || [];
  const loading = isSearching ? searchLoading : eventsLoading;
  const error = isSearching ? searchError : eventsError;
  const hasMore = !isSearching && (eventsData?.hasMore || false);

  const handleEventPress = useCallback((event: Event) => {
    navigation.navigate('EventDetails', { eventId: event.id });
  }, [navigation]);

  const handleCategorySelect = useCallback((categoryId: string) => {
    setSelectedCategory(categoryId);
    setCurrentPage(1); // Reset pagination when category changes
  }, []);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleRefresh = useCallback(() => {
    refetchEvents();
  }, [refetchEvents]);

  const handleLoadMore = useCallback(() => {
    if (hasMore && !loading && !isSearching) {
      setCurrentPage(prev => prev + 1);
    }
  }, [hasMore, loading, isSearching]);

  const toggleLayout = useCallback(() => {
    setLayout(prev => prev === 'card' ? 'list' : 'card');
  }, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <ScreenHeader title="Events" />
        <TouchableOpacity onPress={toggleLayout} style={styles.layoutButton}>
          <Text style={styles.layoutButtonText}>
            {layout === 'card' ? '☰' : '⊞'}
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.searchBar}>
        <SearchBar
          placeholder="Search events..."
          value={searchQuery}
          onChangeText={handleSearch}
        />
      </View>
      
      <CategoryFilter
        selectedCategory={selectedCategory}
        onCategorySelect={handleCategorySelect}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {renderHeader()}
      
      <AsyncContent
        loading={loading}
        error={error}
        data={events}
        onRetry={handleRefresh}
        errorTitle="Unable to load events"
        emptyMessage={
          isSearching 
            ? `No events found for "${searchQuery}". Try adjusting your search terms.`
            : "No upcoming events found. Check back later for new events."
        }
        showSkeleton={true}
        skeletonCount={4}
      >
        <EventList
          events={events}
          layout={layout}
          loading={false}
          refreshing={eventsRefreshing}
          hasMore={hasMore}
          onEventPress={handleEventPress}
          onRefresh={handleRefresh}
          onLoadMore={handleLoadMore}
        />
      </AsyncContent>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.surface,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  searchBar: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
  },
  layoutButton: {
    padding: SPACING.sm,
    borderRadius: 8,
    backgroundColor: COLORS.primary + '20',
  },
  layoutButtonText: {
    fontSize: 18,
    color: COLORS.primary,
  },
});
