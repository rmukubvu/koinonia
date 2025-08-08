import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useOffline } from '@/hooks/useOffline';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

interface OfflineIndicatorProps {
  showDetails?: boolean;
  onPress?: () => void;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  showDetails = false,
  onPress,
}) => {
  const { isOnline, networkInfo, cacheInfo } = useOffline();

  if (isOnline) {
    return null;
  }

  const formatLastOnlineTime = (date: Date | null): string => {
    if (!date) return 'Unknown';
    
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  const formatCacheSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (showDetails) {
    return (
      <TouchableOpacity style={styles.detailedContainer} onPress={onPress}>
        <View style={styles.header}>
          <View style={styles.statusIndicator} />
          <Text style={styles.title}>Offline Mode</Text>
        </View>
        
        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Last online:</Text>
            <Text style={styles.detailValue}>
              {formatLastOnlineTime(networkInfo.lastOnlineTime)}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Pending actions:</Text>
            <Text style={styles.detailValue}>{networkInfo.pendingActions}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Cached data:</Text>
            <Text style={styles.detailValue}>
              {formatCacheSize(cacheInfo.totalSize)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.simpleContainer} onPress={onPress}>
      <View style={styles.statusIndicator} />
      <Text style={styles.simpleText}>
        You're offline • {networkInfo.pendingActions} pending
      </Text>
    </TouchableOpacity>
  );
};

// Animated version for smooth transitions
export const AnimatedOfflineIndicator: React.FC<OfflineIndicatorProps> = (props) => {
  const { isOnline } = useOffline();
  const [fadeAnim] = React.useState(new Animated.Value(isOnline ? 0 : 1));

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: isOnline ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOnline, fadeAnim]);

  if (isOnline) {
    return null;
  }

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <OfflineIndicator {...props} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  simpleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning + '20',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.warning + '40',
  },
  detailedContainer: {
    backgroundColor: COLORS.warning + '10',
    padding: SPACING.md,
    borderRadius: 8,
    margin: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.warning + '30',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.warning,
    marginRight: SPACING.sm,
  },
  title: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  simpleText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
  },
  details: {
    marginTop: SPACING.xs,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  detailLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  detailValue: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
});