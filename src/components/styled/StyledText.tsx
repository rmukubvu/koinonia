import React from 'react';
import { Text, TextStyle } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { TYPOGRAPHY, FONT_SIZES } from '@/utils/constants';

interface StyledTextProps {
  children: React.ReactNode;
  variant?: keyof typeof TYPOGRAPHY;
  color?: 'primary' | 'secondary' | 'text' | 'textSecondary' | 'textTertiary' | 'error' | 'success' | 'warning' | 'white' | 'black';
  align?: 'left' | 'center' | 'right' | 'justify';
  weight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
  size?: keyof typeof FONT_SIZES;
  style?: TextStyle;
  numberOfLines?: number;
  onPress?: () => void;
}

export const StyledText: React.FC<StyledTextProps> = ({
  children,
  variant = 'body',
  color = 'text',
  align = 'left',
  weight,
  size,
  style,
  numberOfLines,
  onPress,
}) => {
  const { colors } = useTheme();

  const getTextStyle = (): TextStyle => {
    const baseStyle = TYPOGRAPHY[variant];
    
    return {
      ...baseStyle,
      color: colors[color] || colors.text,
      textAlign: align,
      ...(weight && { fontWeight: weight }),
      ...(size && { fontSize: FONT_SIZES[size] }),
    };
  };

  return (
    <Text
      style={[getTextStyle(), style]}
      numberOfLines={numberOfLines}
      onPress={onPress}
    >
      {children}
    </Text>
  );
};
