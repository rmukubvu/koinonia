import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { formatDonationAmount } from '@/utils/paymentModels';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '@/utils/constants';

interface DonationAmountSelectorProps {
  suggestedAmounts: number[];
  currency: string;
  selectedAmount: number | null;
  customAmount: string;
  onAmountSelect: (amount: number) => void;
  onCustomAmountChange: (amount: string) => void;
  onCustomAmountFocus: () => void;
  isCustomSelected: boolean;
}

export const DonationAmountSelector: React.FC<DonationAmountSelectorProps> = ({
  suggestedAmounts,
  currency,
  selectedAmount,
  customAmount,
  onAmountSelect,
  onCustomAmountChange,
  onCustomAmountFocus,
  isCustomSelected,
}) => {
  const [customInputFocused, setCustomInputFocused] = useState(false);

  const handleCustomFocus = () => {
    setCustomInputFocused(true);
    onCustomAmountFocus();
  };

  const handleCustomBlur = () => {
    setCustomInputFocused(false);
  };

  const getCurrencySymbol = (currency: string): string => {
    const symbols: Record<string, string> = {
      'USD': '$',
      'NGN': '₦',
      'GBP': '£',
      'EUR': '€',
      'CAD': 'C$',
    };
    return symbols[currency] || currency;
  };

  return (
    <View style={styles.container}>
      {/* Suggested Amounts */}
      <Text style={styles.sectionTitle}>Select Amount</Text>
      <View style={styles.suggestedAmountsContainer}>
        {suggestedAmounts.map((amount, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.amountButton,
              selectedAmount === amount && !isCustomSelected && styles.selectedAmountButton,
            ]}
            onPress={() => onAmountSelect(amount)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.amountButtonText,
                selectedAmount === amount && !isCustomSelected && styles.selectedAmountButtonText,
              ]}
            >
              {formatDonationAmount(amount, currency)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Custom Amount */}
      <View style={styles.customAmountSection}>
        <Text style={styles.customAmountLabel}>Or enter custom amount</Text>
        <View
          style={[
            styles.customAmountContainer,
            (customInputFocused || isCustomSelected) && styles.customAmountContainerFocused,
          ]}
        >
          <Text style={styles.currencySymbol}>{getCurrencySymbol(currency)}</Text>
          <TextInput
            style={styles.customAmountInput}
            value={customAmount}
            onChangeText={onCustomAmountChange}
            onFocus={handleCustomFocus}
            onBlur={handleCustomBlur}
            placeholder="0"
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="numeric"
            returnKeyType="done"
          />
        </View>
      </View>

      {/* Amount Display */}
      {(selectedAmount || (isCustomSelected && customAmount)) && (
        <View style={styles.selectedAmountDisplay}>
          <Text style={styles.selectedAmountLabel}>Selected Amount:</Text>
          <Text style={styles.selectedAmountValue}>
            {isCustomSelected && customAmount
              ? `${getCurrencySymbol(currency)}${customAmount}`
              : selectedAmount
              ? formatDonationAmount(selectedAmount, currency)
              : ''}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginBottom: SPACING.md,
    fontWeight: '600',
  },
  suggestedAmountsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  amountButton: {
    width: '48%',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  selectedAmountButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  amountButtonText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontWeight: '600',
  },
  selectedAmountButtonText: {
    color: COLORS.background,
  },
  customAmountSection: {
    marginBottom: SPACING.md,
  },
  customAmountLabel: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  customAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  customAmountContainerFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.background,
  },
  currencySymbol: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginRight: SPACING.xs,
    fontWeight: '600',
  },
  customAmountInput: {
    flex: 1,
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    fontWeight: '600',
    padding: 0,
  },
  selectedAmountDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.primary + '10',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  selectedAmountLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  selectedAmountValue: {
    ...TYPOGRAPHY.h4,
    color: COLORS.primary,
    fontWeight: '700',
  },
});
