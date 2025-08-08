import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { PrayerHistory } from '@/utils/prayerModels';
import { prayerService } from '@/services/prayerService';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

export const PrayerHistoryScreen: React.FC = () => {
  const navigation = useNavigation();
  const [prayerHistory, setPrayerHistory] = useState<PrayerHistory[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'favorites'>('all');

  useFocusEffect(
    useCallback(() => {
      loadPrayerHistory();
    }, [])
  );

  const loadPrayerHistory = async (isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const history = await prayerService.getPrayerHistory();
      setPrayerHistory(history);
    } catch (error) {
      console.error('Error loading prayer history:', error);
      Alert.alert('Error', 'Unable to load prayer history. Please try again.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadPrayerHistory(true);
  };

  const handleDeletePrayer = async (prayerId: string) => {
    Alert.alert(
      'Delete Prayer',
      'Are you sure you want to delete this prayer from your history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await prayerService.deletePrayer(prayerId);
              setPrayerHistory(prev => prev.filter(prayer => prayer.id !== prayerId));
            } catch (error) {
              console.error('Error deleting prayer:', error);
              Alert.alert('Error', 'Unable to delete prayer. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleToggleFavorite = async (prayerId: string) => {
    try {
      const prayer = prayerHistory.find(p => p.id === prayerId);
      if (!prayer) return;

      await prayerService.togglePrayerFavorite(prayerId);
      setPrayerHistory(prev =>
        prev.map(p => p.id === prayerId ? { ...p, isFavorite: !p.isFavorite } : p)
      );
    } catch (error) {
      console.error('Error toggling favorite:', error);
      Alert.alert('Error', 'Unable to update favorite status. Please try again.');
    }
  };

  const handleViewPrayer = (prayer: PrayerHistory) => {
    (navigation as any).navigate('PrayerResponse', {
      prayerResponse: prayer.prayerResponse,
    });
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return 'Today';
    } else if (diffDays === 2) {
      return 'Yesterday';
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      });
    }
  };

  const getCategoryColor = (category: string): string => {
    const categoryColors: { [key: string]: string } = {
      'healing': '#4CAF50',
      'guidance': '#2196F3',
      'thanksgiving': '#FF9800',
      'family': '#E91E63',
      'financial': '#9C27B0',
      'spiritual': '#673AB7',
    };
    return categoryColors[category.toLowerCase()] || COLORS.primary;
  };

  const filteredPrayers = prayerHistory.filter(prayer => {
    if (selectedFilter === 'favorites') {
      return prayer.isFavorite;
    }
    return true;
  });

  const renderFilterTabs = () => (
    <View style={styles.filterTabs}>
      <TouchableOpacity
        style={[
          styles.filterTab,
          selectedFilter === 'all' && styles.filterTabActive,
        ]}
        onPress={() => setSelectedFilter('all')}
      >
        <Text
          style={[
            styles.filterTabText,
            selectedFilter === 'all' && styles.filterTabTextActive,
          ]}
        >
          All Prayers ({prayerHistory.length})
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.filterTab,
          selectedFilter === 'favorites' && styles.filterTabActive,
        ]}
        onPress={() => setSelectedFilter('favorites')}
      >
        <Text
          style={[
            styles.filterTabText,
            selectedFilter === 'favorites' && styles.filterTabTextActive,
          ]}
        >
          Favorites ({prayerHistory.filter(p => p.isFavorite).length})
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderPrayerCard = (prayer: PrayerHistory) => (
    <TouchableOpacity
      key={prayer.id}
      style={styles.prayerCard}
      onPress={() => handleViewPrayer(prayer)}
      activeOpacity={0.7}
    >
      <View style={styles.prayerCardHeader}>
        <View style={styles.prayerCardInfo}>
          <View style={[
            styles.categoryBadge,
            { backgroundColor: getCategoryColor(prayer.prayerRequest.category) + '20' }
          ]}>
            <Text style={[
              styles.categoryText,
              { color: getCategoryColor(prayer.prayerRequest.category) }
            ]}>
              {prayer.prayerRequest.category.charAt(0).toUpperCase() + prayer.prayerRequest.category.slice(1)}
            </Text>
          </View>
          <Text style={styles.dateText}>{formatDate(prayer.createdAt.toString())}</Text>
        </View>

        <View style={styles.prayerCardActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleToggleFavorite(prayer.id)}
          >
            <Text style={[
              styles.actionIcon,
              { color: prayer.isFavorite ? COLORS.accent : COLORS.textSecondary }
            ]}>
              {prayer.isFavorite ? '❤️' : '🤍'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDeletePrayer(prayer.id)}
          >
            <Text style={[styles.actionIcon, { color: COLORS.error }]}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.prayerPreview} numberOfLines={3}>
        {prayer.prayerRequest.request}
      </Text>

      {prayer.prayerResponse.scriptureReferences && prayer.prayerResponse.scriptureReferences.length > 0 && (
        <View style={styles.scripturePreview}>
          <Text style={styles.scriptureIcon}>📜</Text>
          <Text style={styles.scriptureText} numberOfLines={1}>
            {prayer.prayerResponse.scriptureReferences[0].book} {prayer.prayerResponse.scriptureReferences[0].chapter}:{prayer.prayerResponse.scriptureReferences[0].verse}
            {prayer.prayerResponse.scriptureReferences.length > 1 && ` +${prayer.prayerResponse.scriptureReferences.length - 1} more`}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <ScreenWrapper>
        <ScreenHeader title="Prayer History" />
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading your prayers...</Text>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScreenHeader title="Prayer History" />
      
      <View style={styles.container}>
        {renderFilterTabs()}

        {filteredPrayers.length === 0 ? (
          <EmptyState
            icon="🙏"
            title={selectedFilter === 'favorites' ? 'No Favorite Prayers' : 'No Prayer History'}
            message={
              selectedFilter === 'favorites'
                ? 'You haven\'t marked any prayers as favorites yet. Tap the heart icon on any prayer to add it to your favorites.'
                : 'You haven\'t submitted any prayer requests yet. Start by sharing what\'s on your heart.'
            }
            actionText={selectedFilter === 'favorites' ? 'View All Prayers' : 'Submit Prayer Request'}
            onAction={() => {
              if (selectedFilter === 'favorites') {
                setSelectedFilter('all');
              } else {
                (navigation as any).navigate('PrayerRequest');
              }
            }}
          />
        ) : (
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                colors={[COLORS.primary]}
                tintColor={COLORS.primary}
              />
            }
          >
            <View style={styles.prayersList}>
              {filteredPrayers.map(renderPrayerCard)}
            </View>

            {/* Stats Section */}
            <View style={styles.statsSection}>
              <Text style={styles.statsTitle}>Prayer Journey</Text>
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{prayerHistory.length}</Text>
                  <Text style={styles.statLabel}>Total Prayers</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{prayerHistory.filter(p => p.isFavorite).length}</Text>
                  <Text style={styles.statLabel}>Favorites</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>
                    {prayerHistory.reduce((total, prayer) => 
                      total + (prayer.prayerResponse.scriptureReferences?.length || 0), 0
                    )}
                  </Text>
                  <Text style={styles.statLabel}>Scripture Refs</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        )}
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },
  filterTabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
    borderRadius: 12,
    padding: SPACING.xs,
  },
  filterTab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
  },
  filterTabText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  filterTabTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  prayersList: {
    paddingHorizontal: SPACING.md,
  },
  prayerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  prayerCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  prayerCardInfo: {
    flex: 1,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    marginBottom: SPACING.xs,
  },
  categoryText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  dateText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  prayerCardActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: SPACING.xs,
    marginLeft: SPACING.xs,
  },
  actionIcon: {
    fontSize: 18,
  },
  prayerPreview: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  scripturePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: SPACING.sm,
  },
  scriptureIcon: {
    fontSize: 14,
    marginRight: SPACING.xs,
  },
  scriptureText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    flex: 1,
  },
  statsSection: {
    margin: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
  },
  statsTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statCard: {
    alignItems: 'center',
  },
  statNumber: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
});
