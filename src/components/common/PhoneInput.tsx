import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import PhoneInputComponent from 'react-phone-number-input/react-native-input';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

interface PhoneInputProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  required?: boolean;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({
  label,
  value,
  onChangeText,
  error,
  required = false,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      <PhoneInputComponent
        value={value}
        onChange={(value) => onChangeText(value || '')}
        defaultCountry="NG"
        style={[
          styles.input,
          error && styles.inputError,
        ]}
        textInputProps={{
          placeholderTextColor: COLORS.textSecondary,
          style: styles.textInput,
        }}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  required: {
    color: COLORS.error,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  textInput: {
    fontSize: 16,
    color: COLORS.textPrimary,
    flex: 1,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
});