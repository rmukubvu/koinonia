import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { DonationType, PaymentMethod, DonationData, formatDonationAmount } from '@/utils/paymentModels';
import { paymentService } from '@/services/paymentService';
import { useProcessDonationMutation } from '@/store/api/paymentApi';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '@/utils/constants';

interface DonationScreenProps {
  route: {
    params: {
      donationType: DonationType;
      amount: number;
      currency: string;
    };
  };
}

export const DonationScreen: React.FC<DonationScreenProps> = ({ route }) => {
  const navigation = useNavigation();
  const { donationType, amount, currency } = route.params;

  const [donorName, setDonorName] = useState<string>('');
  const [donorEmail, setDonorEmail] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [availablePaymentMethods, setAvailablePaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const [processDonation] = useProcessDonationMutation();

  useEffect(() => {
    initializePaymentMethods();
    loadUserInfo();
  }, []);

  const initializePaymentMethods = async () => {
    try {
      const methods = await paymentService.getAvailablePaymentMethods();
      setAvailablePaymentMethods(methods);
      if (methods.length > 0) {
        setSelectedPaymentMethod(methods[0]);
      }
    } catch (error) {
      console.error('Failed to load payment methods:', error);
      Alert.alert('Error', 'Failed to load payment methods. Please try again.');
    }
  };

  const loadUserInfo = async () => {
    try {
      // Mock user info loading - in real app this would come from user service
      const mockUserInfo = {
        name: 'John Doe',
        email: 'john.doe@example.com',
      };
      setDonorName(mockUserInfo.name);
      setDonorEmail(mockUserInfo.email);
    } catch (error) {
      console.error('Failed to load user info:', error);
    }
  };

  const validateForm = (): boolean => {
    if (!isAnonymous) {
      if (!donorName.trim()) {
        Alert.alert('Validation Error', 'Please enter your name.');
        return false;
      }
      if (!donorEmail.trim()) {
        Alert.alert('Validation Error', 'Please enter your email address.');
        return false;
      }
      if (!/\S+@\S+\.\S+/.test(donorEmail)) {
        Alert.alert('Validation Error', 'Please enter a valid email address.');
        return false;
      }
    }
    if (!selectedPaymentMethod) {
      Alert.alert('Validation Error', 'Please select a payment method.');
      return false;
    }
    return true;
  };

  const createDonationData = (params: {
    type: DonationType;
    amount: number;
    currency: string;
    message?: string;
    donorName?: string;
    donorEmail?: string;
    isAnonymous: boolean;
  }): DonationData => {
    return {
      type: params.type,
      amount: params.amount,
      currency: params.currency,
      message: params.message || '',
      donorName: params.donorName || '',
      donorEmail: params.donorEmail || '',
      isAnonymous: params.isAnonymous,
      isRecurring: false,
    };
  };

  const handleDonation = async () => {
    if (!validateForm()) return;

    setIsProcessing(true);
    try {
      // Create donation data
      const donationData = createDonationData({
        type: donationType,
        amount,
        currency,
        message: message.trim() || undefined,
        donorName: isAnonymous ? undefined : donorName.trim(),
        donorEmail: isAnonymous ? undefined : donorEmail.trim(),
        isAnonymous,
      });

      // Process payment
      const paymentResult = await paymentService.processPayment(
        donationData,
        selectedPaymentMethod!
      );

      if (paymentResult.success) {
        // Create donation record
        await processDonation({
          donationData,
          paymentMethod: selectedPaymentMethod!,
        }).unwrap();

        // Navigate back with success
        Alert.alert(
          'Donation Successful!',
          `Thank you for your generous donation of ${formatDonationAmount(amount, currency)}. Your transaction ID is: ${paymentResult.transactionId}`,
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert(
          'Payment Failed',
          paymentResult.error || 'Payment could not be processed. Please try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Donation failed:', error);
      Alert.alert(
        'Donation Failed',
        'An error occurred while processing your donation. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const getDonationTypeDisplayName = (type: DonationType): string => {
    switch (type) {
      case DonationType.TITHE:
        return 'Tithe';
      case DonationType.OFFERING:
        return 'Offering';
      case DonationType.BUILDING_FUND:
        return 'Building Fund';
      case DonationType.CONFERENCE:
        return 'Conference';
      case DonationType.MISSIONS:
        return 'Missions';
      default:
        return 'Donation';
    }
  };

  const getPaymentMethodDisplayName = (method: PaymentMethod): string => {
    switch (method) {
      case PaymentMethod.PAYSTACK:
        return 'Paystack (Card/Bank)';
      case PaymentMethod.STRIPE:
        return 'Stripe (Card)';
      default:
        return method;
    }
  };

  return (
    <ScreenWrapper>
      <ScreenHeader title="Complete Donation" />
      
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Donation Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Donation Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Type:</Text>
            <Text style={styles.summaryValue}>{getDonationTypeDisplayName(donationType)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Amount:</Text>
            <Text style={styles.summaryAmount}>{formatDonationAmount(amount, currency)}</Text>
          </View>
        </View>

        {/* Donor Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Donor Information</Text>
          
          <View style={styles.checkboxContainer}>
            <Button
              title={isAnonymous ? '☑️ Anonymous Donation' : '☐ Anonymous Donation'}
              onPress={() => setIsAnonymous(!isAnonymous)}
              variant="outline"
              style={styles.checkboxButton}
            />
          </View>

          {!isAnonymous && (
            <>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Full Name *</Text>
                <TextInput
                  style={styles.textInput}
                  value={donorName}
                  onChangeText={setDonorName}
                  placeholder="Enter your full name"
                  placeholderTextColor={COLORS.textSecondary}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Email Address *</Text>
                <TextInput
                  style={styles.textInput}
                  value={donorEmail}
                  onChangeText={setDonorEmail}
                  placeholder="Enter your email address"
                  placeholderTextColor={COLORS.textSecondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </>
          )}

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Message (Optional)</Text>
            <TextInput
              style={[styles.textInput, styles.messageInput]}
              value={message}
              onChangeText={setMessage}
              placeholder="Add a personal message or prayer request"
              placeholderTextColor={COLORS.textSecondary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Payment Method Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          {availablePaymentMethods.map((method) => (
            <Button
              key={method}
              title={getPaymentMethodDisplayName(method)}
              onPress={() => setSelectedPaymentMethod(method)}
              variant={selectedPaymentMethod === method ? 'primary' : 'outline'}
              style={styles.paymentMethodButton}
            />
          ))}
        </View>

        {/* Security Notice */}
        <View style={styles.securityNotice}>
          <Text style={styles.securityTitle}>🔒 Secure Payment</Text>
          <Text style={styles.securityText}>
            Your payment information is encrypted and secure. We do not store your card details.
          </Text>
        </View>

        {/* Donate Button */}
        <View style={styles.donateSection}>
          <Button
            title={isProcessing ? 'Processing...' : `Donate ${formatDonationAmount(amount, currency)}`}
            onPress={handleDonation}
            disabled={isProcessing}
            style={styles.donateButton}
          />
          {isProcessing && (
            <View style={styles.loadingContainer}>
              <LoadingSpinner size="small" />
              <Text style={styles.loadingText}>Processing your donation...</Text>
            </View>
          )}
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
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginVertical: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    fontWeight: '600',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  summaryLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontWeight: '500',
  },
  summaryAmount: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primary,
    fontWeight: '700',
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: SPACING.md,
    fontWeight: '600',
  },
  checkboxContainer: {
    marginBottom: SPACING.md,
  },
  checkboxButton: {
    alignSelf: 'flex-start',
  },
  inputContainer: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    marginBottom: SPACING.xs,
    fontWeight: '500',
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  messageInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  paymentMethodButton: {
    marginBottom: SPACING.sm,
  },
  securityNotice: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.success,
  },
  securityTitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  securityText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  donateSection: {
    marginBottom: SPACING.xxl,
  },
  donateButton: {
    marginHorizontal: 0,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
});
