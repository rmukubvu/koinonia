import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { SPACING, BORDER_RADIUS, SHADOWS } from '@/utils/constants';

interface StyledCardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'filled';
  padding?: keyof typeof SPACING;
  margin?: keyof typeof SPACING;
  borderRadius?: keyof typeof BORDER_RADIUS;
  shadow?: keyof typeof SHADOWS;
  style?: ViewStyle;
}

export const StyledCard: React.FC<StyledCardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  margin,
  borderRadius = 'md',
  shadow = 'sm',
  style,
}) => {
  const { colors, isDark } = useTheme();

  const getCardStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      padding: SPACING[padding],
      borderRadius: BORDER_RADIUS[borderRadius],
      ...(margin && { margin: SPACING[margin] }),
    };

    switch (variant) {
      case 'elevated':
        return {
          ...baseStyle,
          backgroundColor: colors.surface,
          ...SHADOWS[shadow],
        };
      
      case 'outlined':
        return {
          ...baseStyle,
          backgroundColor: colors.background,
          borderWidth: 1,
          borderColor: colors.border,
        };
      
      case 'filled':
        return {
          ...baseStyle,
          backgroundColor: colors.surfaceVariant,
        };
      
      default:
        return {
          ...baseStyle,
          backgroundColor: colors.surface,
          ...SHADOWS.sm,
        };
    }
  };

  return (
    <View style={[getCardStyle(), style]}>
      {children}
    </View>
  );
};
