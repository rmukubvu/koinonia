import React, { useEffect } from 'react';
import { View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { useTheme } from '@/contexts/ThemeContext';
import { StyledText } from '@/components/styled/StyledText';
import { SPACING } from '@/utils/constants';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
  message?: string;
  style?: ViewStyle;
  variant?: 'spinner' | 'dots' | 'pulse';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium',
  color,
  message,
  style,
  variant = 'spinner',
}) => {
  const { colors } = useTheme();
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const spinnerColor = color || colors.primary;

  const getSizeValue = () => {
    switch (size) {
      case 'small':
        return 20;
      case 'large':
        return 50;
      default:
        return 35;
    }
  };

  useEffect(() => {
    if (variant === 'spinner') {
      rotation.value = withRepeat(
        withTiming(360, { duration: 1000 }),
        -1,
        false
      );
    } else if (variant === 'pulse') {
      scale.value = withRepeat(
        withTiming(1.2, { duration: 800 }),
        -1,
        true
      );
      opacity.value = withRepeat(
        withTiming(0.5, { duration: 800 }),
        -1,
        true
      );
    }
  }, [rotation, scale, opacity, variant]);

  const spinnerStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  const pulseStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const renderSpinner = () => {
    const sizeValue = getSizeValue();
    
    if (variant === 'dots') {
      return <DotsLoader size={sizeValue} color={spinnerColor} />;
    }

    if (variant === 'pulse') {
      return (
        <Animated.View
          style={[
            {
              width: sizeValue,
              height: sizeValue,
              borderRadius: sizeValue / 2,
              backgroundColor: spinnerColor,
            },
            pulseStyle,
          ]}
        />
      );
    }

    // Default spinner
    return (
      <Animated.View
        style={[
          {
            width: sizeValue,
            height: sizeValue,
            borderWidth: 3,
            borderColor: colors.border,
            borderTopColor: spinnerColor,
            borderRadius: sizeValue / 2,
          },
          spinnerStyle,
        ]}
      />
    );
  };

  return (
    <View
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          padding: SPACING.md,
        },
        style,
      ]}
    >
      {renderSpinner()}
      {message && (
        <StyledText
          variant="body"
          color="textSecondary"
          align="center"
          style={{ marginTop: SPACING.sm }}
        >
          {message}
        </StyledText>
      )}
    </View>
  );
};

// Dots loader component
const DotsLoader: React.FC<{ size: number; color: string }> = ({ size, color }) => {
  const dot1 = useSharedValue(0);
  const dot2 = useSharedValue(0);
  const dot3 = useSharedValue(0);

  useEffect(() => {
    const animateDots = () => {
      dot1.value = withRepeat(
        withTiming(1, { duration: 600 }),
        -1,
        true
      );
      
      setTimeout(() => {
        dot2.value = withRepeat(
          withTiming(1, { duration: 600 }),
          -1,
          true
        );
      }, 200);
      
      setTimeout(() => {
        dot3.value = withRepeat(
          withTiming(1, { duration: 600 }),
          -1,
          true
        );
      }, 400);
    };

    animateDots();
  }, [dot1, dot2, dot3]);

  const createDotStyle = (dotValue: Animated.SharedValue<number>) => {
    return useAnimatedStyle(() => {
      const scale = interpolate(dotValue.value, [0, 1], [0.5, 1]);
      const opacity = interpolate(dotValue.value, [0, 1], [0.3, 1]);
      
      return {
        transform: [{ scale }],
        opacity,
      };
    });
  };

  const dotSize = size * 0.3;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Animated.View
        style={[
          {
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: color,
            marginHorizontal: 2,
          },
          createDotStyle(dot1),
        ]}
      />
      <Animated.View
        style={[
          {
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: color,
            marginHorizontal: 2,
          },
          createDotStyle(dot2),
        ]}
      />
      <Animated.View
        style={[
          {
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: color,
            marginHorizontal: 2,
          },
          createDotStyle(dot3),
        ]}
      />
    </View>
  );
};

// Full screen loading overlay
export const LoadingOverlay: React.FC<{
  visible: boolean;
  message?: string;
}> = ({ visible, message }) => {
  const { colors } = useTheme();

  if (!visible) return null;

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: colors.background + '80', // 50% opacity
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
      }}
    >
      <View
        style={{
          backgroundColor: colors.surface,
          padding: SPACING.xl,
          borderRadius: 12,
          alignItems: 'center',
          minWidth: 120,
        }}
      >
        <LoadingSpinner size="large" message={message} />
      </View>
    </View>
  );
};
