import React from 'react';
import { Pressable, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { ANIMATION } from '@/utils/constants';

interface AnimatedPressableProps {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  style?: ViewStyle;
  animationType?: 'scale' | 'opacity' | 'bounce';
  disabled?: boolean;
  hapticFeedback?: boolean;
}

const AnimatedPressableComponent = Animated.createAnimatedComponent(Pressable);

export const AnimatedPressable: React.FC<AnimatedPressableProps> = ({
  children,
  onPress,
  onLongPress,
  style,
  animationType = 'scale',
  disabled = false,
  hapticFeedback = true,
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    switch (animationType) {
      case 'opacity':
        return {
          opacity: opacity.value,
        };
      case 'bounce':
        return {
          transform: [{ scale: scale.value }],
        };
      default: // scale
        return {
          transform: [{ scale: scale.value }],
          opacity: opacity.value,
        };
    }
  });

  const handlePressIn = () => {
    if (disabled) return;

    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    switch (animationType) {
      case 'opacity':
        opacity.value = withTiming(0.7, { duration: ANIMATION.fast });
        break;
      case 'bounce':
        scale.value = withSpring(1.1, { damping: 10, stiffness: 400 });
        break;
      default: // scale
        scale.value = withTiming(0.95, { duration: ANIMATION.fast });
        opacity.value = withTiming(0.8, { duration: ANIMATION.fast });
        break;
    }
  };

  const handlePressOut = () => {
    if (disabled) return;

    switch (animationType) {
      case 'opacity':
        opacity.value = withTiming(1, { duration: ANIMATION.fast });
        break;
      case 'bounce':
        scale.value = withSpring(1, { damping: 10, stiffness: 400 });
        break;
      default: // scale
        scale.value = withTiming(1, { duration: ANIMATION.fast });
        opacity.value = withTiming(1, { duration: ANIMATION.fast });
        break;
    }
  };

  return (
    <AnimatedPressableComponent
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[style, animatedStyle]}
      disabled={disabled}
    >
      {children}
    </AnimatedPressableComponent>
  );
};
