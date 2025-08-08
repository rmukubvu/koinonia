import React from 'react';
import { TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { StyledText } from './StyledText';
import { SPACING, BORDER_RADIUS, BUTTON_HEIGHTS, SHADOWS } from '@/utils/constants';

interface StyledButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

export const StyledButton: React.FC<StyledButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
}) => {
  const { colors } = useTheme();

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      height: BUTTON_HEIGHTS[size],
      paddingHorizontal: SPACING.lg,
      borderRadius: BORDER_RADIUS.md,
      justifyContent: 'center',
      alignItems: 'center',
      ...(fullWidth && { width: '100%' }),
    };

    if (disabled) {
      return {
        ...baseStyle,
        backgroundColor: colors.border,
        opacity: 0.6,
      };
    }

    switch (variant) {
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: colors.secondary,
          ...SHADOWS.sm,
        };
      
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: colors.primary,
        };
      
      case 'ghost':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
        };
      
      case 'danger':
        return {
          ...baseStyle,
          backgroundColor: colors.error,
          ...SHADOWS.sm,
        };
      
      default: // primary
        return {
          ...baseStyle,
          backgroundColor: colors.primary,
          ...SHADOWS.sm,
        };
    }
  };

  const getTextColor = () => {
    if (disabled) return 'textSecondary';
    if (variant === 'outline' || variant === 'ghost') return 'primary';
    return 'white';
  };

  return (
    <TouchableOpacity
      style={[getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      <StyledText
        variant="body"
        color={getTextColor()}
        weight="600"
      >
        {loading ? 'Loading...' : title}
      </StyledText>
    </TouchableOpacity>
  );
};
