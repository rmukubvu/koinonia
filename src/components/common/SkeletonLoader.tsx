import React, { useEffect } from 'react';
import { View, ViewStyle, DimensionValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/contexts/ThemeContext';
import { SPACING, BORDER_RADIUS } from '@/utils/constants';

interface SkeletonLoaderProps {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
  variant?: 'rectangular' | 'circular' | 'text';
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width = '100%',
  height = 20,
  borderRadius = BORDER_RADIUS.sm,
  style,
  variant = 'rectangular',
}) => {
  const { colors } = useTheme();
  const shimmerTranslate = useSharedValue(-1);

  useEffect(() => {
    shimmerTranslate.value = withRepeat(
      withTiming(1, { duration: 1500 }),
      -1,
      false
    );
  }, [shimmerTranslate]);

  const animatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      shimmerTranslate.value,
      [-1, 1],
      [-200, 200]
    );

    return {
      transform: [{ translateX }],
    };
  });

  const getSkeletonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      width,
      height,
      borderRadius: variant === 'circular' ? height / 2 : borderRadius,
      backgroundColor: colors.border,
      overflow: 'hidden',
    };

    if (variant === 'text') {
      return {
        ...baseStyle,
        height: 16,
        borderRadius: BORDER_RADIUS.xs,
      };
    }

    return baseStyle;
  };

  return (
    <View style={[getSkeletonStyle(), style]}>
      <Animated.View
        style={[
          {
            width: '100%',
            height: '100%',
            position: 'absolute',
          },
          animatedStyle,
        ]}
      >
        <LinearGradient
          colors={[
            'transparent',
            colors.surfaceVariant,
            'transparent',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            width: 200,
            height: '100%',
          }}
        />
      </Animated.View>
    </View>
  );
};

// Predefined skeleton components for common use cases
export const VideoCardSkeleton: React.FC = () => {
  return (
    <View style={{ padding: SPACING.md }}>
      <SkeletonLoader
        width="100%"
        height={200}
        borderRadius={BORDER_RADIUS.md}
        style={{ marginBottom: SPACING.sm }}
      />
      <SkeletonLoader
        width="80%"
        height={16}
        variant="text"
        style={{ marginBottom: SPACING.xs }}
      />
      <SkeletonLoader
        width="60%"
        height={14}
        variant="text"
      />
    </View>
  );
};

export const EventCardSkeleton: React.FC = () => {
  return (
    <View style={{ padding: SPACING.md }}>
      <SkeletonLoader
        width="100%"
        height={150}
        borderRadius={BORDER_RADIUS.md}
        style={{ marginBottom: SPACING.sm }}
      />
      <SkeletonLoader
        width="90%"
        height={18}
        variant="text"
        style={{ marginBottom: SPACING.xs }}
      />
      <SkeletonLoader
        width="70%"
        height={14}
        variant="text"
        style={{ marginBottom: SPACING.xs }}
      />
      <SkeletonLoader
        width="50%"
        height={14}
        variant="text"
      />
    </View>
  );
};

export const ProfileSkeleton: React.FC = () => {
  return (
    <View style={{ padding: SPACING.lg, alignItems: 'center' }}>
      <SkeletonLoader
        width={80}
        height={80}
        variant="circular"
        style={{ marginBottom: SPACING.md }}
      />
      <SkeletonLoader
        width="60%"
        height={20}
        variant="text"
        style={{ marginBottom: SPACING.sm }}
      />
      <SkeletonLoader
        width="40%"
        height={16}
        variant="text"
      />
    </View>
  );
};

export const ListItemSkeleton: React.FC = () => {
  return (
    <View style={{ 
      flexDirection: 'row', 
      padding: SPACING.md, 
      alignItems: 'center' 
    }}>
      <SkeletonLoader
        width={50}
        height={50}
        variant="circular"
        style={{ marginRight: SPACING.md }}
      />
      <View style={{ flex: 1 }}>
        <SkeletonLoader
          width="80%"
          height={16}
          variant="text"
          style={{ marginBottom: SPACING.xs }}
        />
        <SkeletonLoader
          width="60%"
          height={14}
          variant="text"
        />
      </View>
    </View>
  );
};
