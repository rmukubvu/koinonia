import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { DonationCategoryCard, DonationAmountSelector, DonationHistory } from '@/components/giving';
import { Button } from '@/components/common/Button';
import { DonationType, PaymentTransaction } from '@/utils/paymentModels';
import { paymentService } from '@/services/paymentService';
import { useGetDonationHistoryQuery } from '@/store/api/paymentApi';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

// Mock donation categories with colors and suggested amounts
const DONATION_CATEGORIES = [
  {
    type: DonationType.TITHE,
    description: 'Your faithful tithe offering to support the church ministry',
    color: COLORS.primary,
    suggestedAmounts: [50, 100, 200, 500],
  },
  {
    type: DonationType.OFFERING,
    description: 'General offering to support church operations and outreach',
    color: COLORS.secondary,
    suggestedAmounts: [25, 50, 100, 250],
  },
  {
    type: DonationType.BUILDING_FUND,
    description: 'Support the church building and infrastructure projects',
    color: COLORS.accent,
    suggestedAmounts: [100, 250, 500, 1000],
  },
  {
    type: DonationType.CONFERENCE,
    description: 'Support for conferences, events, and special programs',
    color: '#00C851',
    suggestedAmounts: [30, 75, 150, 300],
  },
  {
    type: DonationType.MISSIONS,
    description: 'Support missionary work and global outreach programs',
    color: '#FF8800',
    suggestedAmounts: [40, 100, 200, 400],
  },
];

export const GivingDashboard: React.FC = () => {
  const navigation = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState<DonationType | null>(null);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isCustomSelected, setIsCustomSelected] = useState<boolean>(false);
  const [currency, setCurrency] = useState<string>('USD');

  // Get donation history
  const { data: donationHistoryResponse, isLoading: isLoadingHistory } = useGetDonationHistoryQuery({
    limit: 10,
  });

  const donationHistory = (Array.isArray(donationHistoryResponse) 
    ? donationHistoryResponse 
    : donationHistoryResponse?.donations || []) as PaymentTransaction[];

  useEffect(() => {
    initializePaymentService();
  }, []);

  const initializePaymentService = async () => {
    try {
      await paymentService.initialize();
      const preferredCurrency = paymentService.getPreferredCurrency();
      setCurrency(preferredCurrency);
    } catch (error) {
      console.error('Failed to initialize payment service:', error);
    }
  };

  const handleCategorySelect = (category: DonationType) => {
    setSelectedCategory(category);
    // Reset amount selection when category changes
    setSelectedAmount(null);
    setCustomAmount('');
    setIsCustomSelected(false);
  };

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setIsCustomSelected(false);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (amount: string) => {
    setCustomAmount(amount);
    setSelectedAmount(null);
  };

  const handleCustomAmountFocus = () => {
    setIsCustomSelected(true);
    setSelectedAmount(null);
  };

  const getSelectedCategoryData = () => {
    return DONATION_CATEGORIES.find(cat => cat.type === selectedCategory);
  };

  const getFinalAmount = (): number => {
    if (isCustomSelected && customAmount) {
      return parseFloat(customAmount) || 0;
    }
    return selectedAmount || 0;
  };

  const canProceedToDonation = (): boolean => {
    const amount = getFinalAmount();
    return selectedCategory !== null && amount > 0;
  };

  const handleProceedToDonation = () => {
    if (!canProceedToDonation()) {
      Alert.alert('Incomplete Selection', 'Please select a donation category and amount.');
      return;
    }

    const amount = getFinalAmount();
    const validation = paymentService.validateAmount(amount, currency);
    
    if (!validation.isValid) {
      Alert.alert('Invalid Amount', validation.error || 'Please enter a valid amount.');
      return;
    }

    // Navigate to donation screen
    (navigation as any).navigate('DonationScreen', {
      donationType: selectedCategory,
      amount,
      currency,
    });
  };

  const selectedCategoryData = getSelectedCategoryData();

  return (
    <ScreenWrapper>
      <ScreenHeader title="Giving" />
      
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Support Our Ministry</Text>
          <Text style={styles.welcomeMessage}>
            Your generous giving helps us spread the Gospel and serve our community. 
            Thank you for your faithful support.
          </Text>
        </View>

        {/* Donation Categories */}
        <View style={styles.categoriesSection}>
          <Text style={styles.sectionTitle}>Choose Donation Type</Text>
          <View style={styles.categoriesGrid}>
            {DONATION_CATEGORIES.map((category) => (
              <DonationCategoryCard
                key={category.type}
                category={category.type}
                description={category.description}
                color={category.color}
                suggestedAmounts={category.suggestedAmounts}
                currency={currency}
                onPress={handleCategorySelect}
                isSelected={selectedCategory === category.type}
              />
            ))}
          </View>
        </View>

        {/* Amount Selection */}
        {selectedCategory && selectedCategoryData && (
          <View style={styles.amountSection}>
            <DonationAmountSelector
              suggestedAmounts={selectedCategoryData.suggestedAmounts}
              currency={currency}
              selectedAmount={selectedAmount}
              customAmount={customAmount}
              onAmountSelect={handleAmountSelect}
              onCustomAmountChange={handleCustomAmountChange}
              onCustomAmountFocus={handleCustomAmountFocus}
              isCustomSelected={isCustomSelected}
            />
          </View>
        )}

        {/* Proceed Button */}
        {selectedCategory && (
          <View style={styles.proceedSection}>
            <Button
              title="Proceed to Donation"
              onPress={handleProceedToDonation}
              disabled={!canProceedToDonation()}
              style={{
                ...styles.proceedButton,
                backgroundColor: selectedCategoryData?.color || COLORS.primary
              }}
            />
          </View>
        )}

        {/* Donation History */}
        <View style={styles.historySection}>
          <DonationHistory
            donations={donationHistory}
            onDonationPress={(donation) => {
              Alert.alert(
                'Donation Details',
                `Transaction ID: ${donation.id}\nAmount: ${paymentService.formatAmount(
                  donation.donationData.amount,
                  donation.donationData.currency
                )}\nStatus: ${donation.status}`
              );
            }}
            showEmpty={!isLoadingHistory}
          />
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  welcomeSection: {
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  welcomeTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  welcomeMessage: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: SPACING.md,
  },
  categoriesSection: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: SPACING.md,
    fontWeight: '600',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  amountSection: {
    marginBottom: SPACING.lg,
  },
  proceedSection: {
    marginBottom: SPACING.lg,
  },
  proceedButton: {
    marginHorizontal: 0,
  },
  historySection: {
    marginBottom: SPACING.xxl,
  },
});
