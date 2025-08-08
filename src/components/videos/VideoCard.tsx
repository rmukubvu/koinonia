import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Video } from '@/utils/videoModels';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

interface VideoCardProps {
  video: Video;
  onPress: (video: Video) => void;
  layout: 'grid' | 'list';
}

const { width: screenWidth } = Dimensions.get('window');
const GRID_ITEM_WIDTH = (screenWidth - SPACING.lg * 3) / 2;

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  onPress,
  layout,
}) => {
  const handlePress = () => {
    onPress(video);
  };

  if (layout === 'list') {
    return (
      <TouchableOpacity style={styles.listCard} onPress={handlePress}>
        <Image
          source={{ uri: video.thumbnailUrl }}
          style={styles.listThumbnail}
          resizeMode="cover"
        />
        <View style={styles.listContent}>
          <Text style={styles.listTitle} numberOfLines={2}>
            {video.title}
          </Text>
          <Text style={styles.listDescription} numberOfLines={2}>
            {video.description}
          </Text>
          <View style={styles.listMeta}>
            <View style={styles.categoryBadge}>
              <Text style={[styles.categoryText, { color: video.category.color }]}>
                {video.category.name}
              </Text>
            </View>
            <Text style={styles.metaText}>{video.duration}</Text>
          </View>
          <Text style={styles.viewCount}>
            {formatViewCount(video.viewCount)} • {formatDate(video.publishedAt)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.gridCard} onPress={handlePress}>
      <View style={styles.thumbnailContainer}>
        <Image
          source={{ uri: video.thumbnailUrl }}
          style={styles.gridThumbnail}
          resizeMode="cover"
        />
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{video.duration}</Text>
        </View>
      </View>
      <View style={styles.gridContent}>
        <Text style={styles.gridTitle} numberOfLines={2}>
          {video.title}
        </Text>
        <View style={styles.gridMeta}>
          <View style={styles.categoryBadge}>
            <Text style={[styles.categoryText, { color: video.category.color }]}>
              {video.category.name}
            </Text>
          </View>
        </View>
        <Text style={styles.viewCount}>
          {formatViewCount(video.viewCount)}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

// Helper functions
const formatViewCount = (count: number): string => {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M views`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K views`;
  }
  return `${count} views`;
};

const formatDate = (date: Date): string => {
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) return '1 day ago';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
};

const styles = StyleSheet.create({
  // Grid layout styles
  gridCard: {
    width: GRID_ITEM_WIDTH,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  thumbnailContainer: {
    position: 'relative',
  },
  gridThumbnail: {
    width: '100%',
    height: GRID_ITEM_WIDTH * 0.6,
    backgroundColor: COLORS.border,
  },
  durationBadge: {
    position: 'absolute',
    bottom: SPACING.xs,
    right: SPACING.xs,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.background,
    fontSize: 10,
  },
  gridContent: {
    padding: SPACING.sm,
  },
  gridTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    lineHeight: 18,
  },
  gridMeta: {
    marginBottom: SPACING.xs,
  },

  // List layout styles
  listCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    marginBottom: SPACING.sm,
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  listThumbnail: {
    width: 120,
    height: 90,
    backgroundColor: COLORS.border,
  },
  listContent: {
    flex: 1,
    padding: SPACING.sm,
  },
  listTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    lineHeight: 18,
  },
  listDescription: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    lineHeight: 16,
  },
  listMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },

  // Common styles
  categoryBadge: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 12,
  },
  categoryText: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    fontWeight: '600',
  },
  metaText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  viewCount: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 10,
  },
});