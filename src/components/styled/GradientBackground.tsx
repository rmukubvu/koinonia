import React from 'react';
import { View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/contexts/ThemeContext';

interface GradientBackgroundProps {
  children?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'sunset' | 'ocean';
  direction?: 'vertical' | 'horizontal' | 'diagonal';
  style?: ViewStyle;
}

export const GradientBackground: React.FC<GradientBackgroundProps> = ({
  children,
  variant = 'primary',
  direction = 'vertical',
  style,
}) => {
  const { colors } = useTheme();

  const getGradientColors = () => {
    return colors.gradient[variant];
  };

  const getGradientDirection = () => {
    switch (direction) {
      case 'horizontal':
        return { start: { x: 0, y: 0 }, end: { x: 1, y: 0 } };
      case 'diagonal':
        return { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };
      default: // vertical
        return { start: { x: 0, y: 0 }, end: { x: 0, y: 1 } };
    }
  };

  const gradientProps = getGradientDirection();

  return (
    <LinearGradient
      colors={getGradientColors()}
      start={gradientProps.start}
      end={gradientProps.end}
      style={[{ flex: 1 }, style]}
    >
      {children}
    </LinearGradient>
  );
};
