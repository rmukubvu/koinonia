import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

interface VideoHeaderProps {
  layout: 'grid' | 'list';
  onLayoutToggle: () => void;
  onSearchPress: () => void;
  totalVideos?: number;
}

export const VideoHeader: React.FC<VideoHeaderProps> = ({
  layout,
  onLayoutToggle,
  onSearchPress,
  totalVideos,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <Text style={styles.title}>Koinonia Videos</Text>
        {totalVideos !== undefined && (
          <Text style={styles.subtitle}>
            {totalVideos} video{totalVideos !== 1 ? 's' : ''}
          </Text>
        )}
      </View>
      
      <View style={styles.rightSection}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={onSearchPress}
        >
          <Text style={styles.actionIcon}>🔍</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={onLayoutToggle}
        >
          <Text style={styles.actionIcon}>
            {layout === 'grid' ? '☰' : '⊞'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  leftSection: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: SPACING.sm,
    marginLeft: SPACING.xs,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  actionIcon: {
    fontSize: 18,
    color: COLORS.primary,
  },
});