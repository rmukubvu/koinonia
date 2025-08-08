import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { PaymentTransaction, DonationType, PaymentStatus, formatDonationAmount, getDonationTypeDisplayName } from '@/utils/paymentModels';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '@/utils/constants';

interface DonationHistoryProps {
  donations: PaymentTransaction[];
  onDonationPress?: (donation: PaymentTransaction) => void;
  showEmpty?: boolean;
}

export const DonationHistory: React.FC<DonationHistoryProps> = ({
  donations,
  onDonationPress,
  showEmpty = true,
}) => {
  const getStatusColor = (status: PaymentStatus): string => {
    switch (status) {
      case PaymentStatus.SUCCESS:
        return COLORS.success;
      case PaymentStatus.PENDING:
        return COLORS.warning;
      case PaymentStatus.FAILED:
        return COLORS.error;
      case PaymentStatus.CANCELLED:
        return COLORS.textSecondary;
      default:
        return COLORS.textSecondary;
    }
  };

  const getStatusText = (status: PaymentStatus): string => {
    switch (status) {
      case PaymentStatus.SUCCESS:
        return 'Completed';
      case PaymentStatus.PENDING:
        return 'Pending';
      case PaymentStatus.FAILED:
        return 'Failed';
      case PaymentStatus.CANCELLED:
        return 'Cancelled';
      default:
        return 'Unknown';
    }
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  const renderDonationItem = ({ item }: { item: PaymentTransaction }) => (
    <TouchableOpacity
      style={styles.donationItem}
      onPress={() => onDonationPress?.(item)}
      activeOpacity={0.7}
    >
      <View style={styles.donationHeader}>
        <View style={styles.donationInfo}>
          <Text style={styles.donationType}>
            {getDonationTypeDisplayName(item.donationData.type)}
          </Text>
          <Text style={styles.donationDate}>
            {formatDate(item.createdAt)}
          </Text>
        </View>
        <View style={styles.donationAmount}>
          <Text style={styles.amountText}>
            {formatDonationAmount(item.donationData.amount, item.donationData.currency)}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>
      </View>
      
      {item.donationData.message && (
        <Text style={styles.donationNote} numberOfLines={2}>
          {item.donationData.message}
        </Text>
      )}
      
      <View style={styles.donationFooter}>
        <Text style={styles.transactionId}>
          ID: {item.id.slice(-8).toUpperCase()}
        </Text>
        {item.paymentMethod && (
          <Text style={styles.paymentMethod}>
            via {item.paymentMethod}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>💝</Text>
      <Text style={styles.emptyStateTitle}>No Donations Yet</Text>
      <Text style={styles.emptyStateMessage}>
        Your donation history will appear here once you make your first contribution.
      </Text>
    </View>
  );

  if (donations.length === 0 && showEmpty) {
    return renderEmptyState();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Recent Donations</Text>
      <FlatList
        data={donations}
        renderItem={renderDonationItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginBottom: SPACING.md,
    fontWeight: '600',
  },
  listContainer: {
    paddingBottom: SPACING.lg,
  },
  donationItem: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  donationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  donationInfo: {
    flex: 1,
  },
  donationType: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontWeight: '600',
    marginBottom: 2,
  },
  donationDate: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  donationAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  statusText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  donationNote: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    fontStyle: 'italic',
  },
  donationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  transactionId: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontFamily: 'monospace',
  },
  paymentMethod: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyStateTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptyStateMessage: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
