import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MainTabScreenProps } from '@/navigation/types';
import { 
  ScreenWrapper, 
  EmptyState, 
  ErrorBoundary,
  AsyncContent 
} from '@/components/common';
import { 
  VideoSearchBar, 
  VideoList, 
  CategoryFilter 
} from '@/components/videos';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';
import { 
  useGetChannelVideosQuery, 
  useLazySearchVideosQuery,
  useGetVideoCategoriesQuery 
} from '@/store/api/youtubeApi';
import { Video, VIDEO_CATEGORIES } from '@/utils/videoModels';

type VideosScreenProps = MainTabScreenProps<'Videos'>;

export const VideosScreen: React.FC<VideosScreenProps> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [isSearchMode, setIsSearchMode] = useState(false);

  // API queries
  const {
    data: channelVideosData,
    isLoading: isLoadingChannelVideos,
    error: channelVideosError,
    refetch: refetchChannelVideos,
    isFetching: isFetchingChannelVideos,
  } = useGetChannelVideosQuery(
    { category: selectedCategory !== 'all' ? selectedCategory : undefined },
    { skip: isSearchMode }
  );

  const [
    searchVideos,
    {
      data: searchVideosData,
      isLoading: isLoadingSearchVideos,
      error: searchVideosError,
      isFetching: isFetchingSearchVideos,
    }
  ] = useLazySearchVideosQuery();

  const { data: categories = VIDEO_CATEGORIES } = useGetVideoCategoriesQuery(undefined);

  // Determine which data to use
  const currentData = isSearchMode ? searchVideosData : channelVideosData;
  const currentVideos = currentData?.videos || [];
  const isLoading = isSearchMode ? isLoadingSearchVideos : isLoadingChannelVideos;
  const isFetching = isSearchMode ? isFetchingSearchVideos : isFetchingChannelVideos;
  const error = isSearchMode ? searchVideosError : channelVideosError;

  // Filter videos by category if not in search mode
  const filteredVideos = useMemo(() => {
    if (isSearchMode || selectedCategory === 'all') {
      return currentVideos;
    }
    return currentVideos.filter(video => video.category.id === selectedCategory);
  }, [currentVideos, selectedCategory, isSearchMode]);

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setIsSearchMode(false);
      setSearchQuery('');
      return;
    }

    setSearchQuery(query);
    setIsSearchMode(true);
    
    try {
      await searchVideos({
        query: query.trim(),
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
      }).unwrap();
    } catch (error) {
      console.error('Search failed:', error);
    }
  }, [searchVideos, selectedCategory]);

  const handleSearchClear = useCallback(() => {
    setSearchQuery('');
    setIsSearchMode(false);
  }, []);

  const handleCategorySelect = useCallback((categoryId: string) => {
    setSelectedCategory(categoryId);
    
    // If in search mode, re-run search with new category
    if (isSearchMode && searchQuery) {
      searchVideos({
        query: searchQuery,
        category: categoryId !== 'all' ? categoryId : undefined,
      });
    }
  }, [isSearchMode, searchQuery, searchVideos]);

  const handleVideoPress = useCallback((video: Video) => {
    // Get related videos from the same category
    const relatedVideos = filteredVideos
      .filter(v => v.id !== video.id && v.category.id === video.category.id)
      .slice(0, 5);
    
    navigation.navigate('VideoPlayer', {
      video,
      relatedVideos,
    });
  }, [navigation, filteredVideos]);

  const handleRefresh = useCallback(() => {
    if (isSearchMode && searchQuery) {
      searchVideos({
        query: searchQuery,
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
      });
    } else {
      refetchChannelVideos();
    }
  }, [isSearchMode, searchQuery, selectedCategory, searchVideos, refetchChannelVideos]);

  const handleLoadMore = useCallback(() => {
    // TODO: Implement pagination
    console.log('Load more videos');
  }, []);

  const toggleLayout = useCallback(() => {
    setLayout(prev => prev === 'grid' ? 'list' : 'grid');
  }, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>
          {isSearchMode ? `Search Results` : 'Koinonia Videos'}
        </Text>
        {isSearchMode && searchQuery && (
          <Text style={styles.searchResultsSubtitle}>
            for "{searchQuery}"
          </Text>
        )}
        {!isSearchMode && (
          <Text style={styles.subtitle}>
            Browse and watch sermons, teachings, and worship videos
          </Text>
        )}
      </View>
      
      <TouchableOpacity style={styles.layoutToggle} onPress={toggleLayout}>
        <Text style={styles.layoutToggleText}>
          {layout === 'grid' ? '☰' : '⊞'}
        </Text>
      </TouchableOpacity>
    </View>
  );



  return (
    <ErrorBoundary>
      <ScreenWrapper>
        <VideoSearchBar
          placeholder="Search videos..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSearch={handleSearch}
          onClear={handleSearchClear}
          category={selectedCategory}
        />

        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onCategorySelect={handleCategorySelect}
        />

        {renderHeader()}

        <AsyncContent
          loading={isLoading}
          error={error}
          data={filteredVideos}
          onRetry={handleRefresh}
          errorTitle="Unable to load videos"
          emptyMessage={
            isSearchMode 
              ? `No videos found for "${searchQuery}". Try adjusting your search terms.`
              : "No videos available in this category. Try selecting a different category."
          }
          showSkeleton={true}
          skeletonCount={6}
        >
          <VideoList
            videos={filteredVideos}
            layout={layout}
            loading={false}
            refreshing={isFetching}
            hasMore={false} // TODO: Implement pagination
            onVideoPress={handleVideoPress}
            onRefresh={handleRefresh}
            onLoadMore={handleLoadMore}
          />
        </AsyncContent>
      </ScreenWrapper>
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primary,
    fontSize: 20,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  searchResultsSubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    fontSize: 14,
    fontStyle: 'italic',
  },
  layoutToggle: {
    padding: SPACING.sm,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  layoutToggleText: {
    fontSize: 18,
    color: COLORS.textPrimary,
  },
});
