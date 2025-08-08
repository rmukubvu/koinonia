import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { DonationType, getDonationTypeDisplayName, getDonationTypeIcon, formatDonationAmount } from '@/utils/paymentModels';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '@/utils/constants';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - SPACING.lg * 3) / 2;

interface DonationCategoryCardProps {
  category: DonationType;
  description: string;
  color: string;
  suggestedAmounts: number[];
  currency: string;
  onPress: (category: DonationType) => void;
  isSelected?: boolean;
}

export const DonationCategoryCard: React.FC<DonationCategoryCardProps> = ({
  category,
  description,
  color,
  suggestedAmounts,
  currency,
  onPress,
  isSelected = false,
}) => {
  const displayName = getDonationTypeDisplayName(category);
  const icon = getDonationTypeIcon(category);
  const topAmount = suggestedAmounts[suggestedAmounts.length - 1] || 0;

  const handlePress = () => {
    onPress(category);
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isSelected && styles.selectedContainer,
      ]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={[color + '20', color + '10']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          {/* Icon and Title */}
          <View style={styles.header}>
            <View style={[styles.iconContainer, { backgroundColor: color + '30' }]}>
              <Text style={styles.icon}>{icon}</Text>
            </View>
            <Text style={styles.title} numberOfLines={1}>
              {displayName}
            </Text>
          </View>

          {/* Description */}
          <Text style={styles.description} numberOfLines={2}>
            {description}
          </Text>

          {/* Suggested Amount */}
          <View style={styles.footer}>
            <Text style={styles.suggestedLabel}>From</Text>
            <Text style={[styles.suggestedAmount, { color }]}>
              {formatDonationAmount(suggestedAmounts[0] || 0, currency)}
            </Text>
          </View>

          {/* Selection Indicator */}
          {isSelected && (
            <View style={[styles.selectionIndicator, { backgroundColor: color }]}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: 160,
    marginBottom: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: COLORS.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  selectedContainer: {
    elevation: 6,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    transform: [{ scale: 1.02 }],
  },
  gradient: {
    flex: 1,
    padding: SPACING.md,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  icon: {
    fontSize: 24,
  },
  title: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    textAlign: 'center',
    fontWeight: '600',
  },
  description: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  footer: {
    alignItems: 'center',
  },
  suggestedLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  suggestedAmount: {
    ...TYPOGRAPHY.h4,
    fontWeight: '700',
  },
  selectionIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: 'bold',
  },
});
