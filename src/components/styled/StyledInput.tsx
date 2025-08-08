import React from 'react';
import { TextInput, View, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { StyledText } from './StyledText';
import { SPACING, BORDER_RADIUS, INPUT_HEIGHTS, TYPOGRAPHY } from '@/utils/constants';

interface StyledInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outlined' | 'filled';
  multiline?: boolean;
  numberOfLines?: number;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  style?: ViewStyle;
  inputStyle?: TextStyle;
  disabled?: boolean;
}

export const StyledInput: React.FC<StyledInputProps> = ({
  value,
  onChangeText,
  placeholder,
  label,
  error,
  size = 'md',
  variant = 'default',
  multiline = false,
  numberOfLines = 1,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  style,
  inputStyle,
  disabled = false,
}) => {
  const { colors } = useTheme();

  const getContainerStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      marginBottom: SPACING.sm,
    };

    return baseStyle;
  };

  const getInputStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      height: multiline ? undefined : INPUT_HEIGHTS[size],
      minHeight: multiline ? INPUT_HEIGHTS[size] * numberOfLines : undefined,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
      borderRadius: BORDER_RADIUS.sm,
      fontSize: TYPOGRAPHY.body.fontSize,
      color: colors.text,
    };

    if (disabled) {
      return {
        ...baseStyle,
        backgroundColor: colors.border,
        color: colors.textSecondary,
        opacity: 0.6,
      };
    }

    switch (variant) {
      case 'outlined':
        return {
          ...baseStyle,
          backgroundColor: colors.background,
          borderWidth: 1,
          borderColor: error ? colors.error : colors.border,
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
          borderWidth: 1,
          borderColor: error ? colors.error : colors.borderLight,
        };
    }
  };

  return (
    <View style={[getContainerStyle(), style]}>
      {label && (
        <StyledText
          variant="caption"
          color="textSecondary"
          weight="500"
          style={{ marginBottom: SPACING.xs }}
        >
          {label}
        </StyledText>
      )}
      
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        style={[getInputStyle(), inputStyle]}
        multiline={multiline}
        numberOfLines={multiline ? numberOfLines : 1}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        editable={!disabled}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
      
      {error && (
        <StyledText
          variant="caption"
          color="error"
          style={{ marginTop: SPACING.xs }}
        >
          {error}
        </StyledText>
      )}
    </View>
  );
};
