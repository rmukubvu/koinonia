import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { COLORS, SPACING } from '@/utils/constants';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  elevation?: number;
  padding?: number;
  margin?: number;
  borderRadius?: number;
  backgroundColor?: string;
  disabled?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  onPress,
  style,
  elevation = 2,
  padding = SPACING.md,
  margin = 0,
  borderRadius = 8,
  backgroundColor = COLORS.surface,
  disabled = false,
}) => {
  const cardStyle = [
    styles.card,
    {
      padding,
      margin,
      borderRadius,
      backgroundColor,
      elevation,
      shadowOpacity: elevation * 0.1,
      shadowRadius: elevation * 2,
      shadowOffset: {
        width: 0,
        height: elevation,
      },
    },
    disabled && styles.disabled,
    style,
  ];

  if (onPress && !disabled) {
    return (
      <TouchableOpacity
        style={cardStyle}
        onPress={onPress}
        activeOpacity={0.8}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyle}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.textPrimary,
  },
  disabled: {
    opacity: 0.6,
  },
});