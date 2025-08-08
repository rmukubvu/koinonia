import * as Location from 'expo-location';
import { PaymentMethod, PaymentTransaction, PaymentResult, DonationData, PaymentStatus } from '@/utils/paymentModels';
import { notificationScheduler } from './notificationScheduler';
import { notificationService } from './notificationService';

// Payment service configuration
interface PaymentConfig {
  paystackPublicKey: string;
  stripePublicKey: string;
  defaultCurrency: string;
  supportedCurrencies: string[];
}

// Default configuration - these should be loaded from environment variables
const DEFAULT_CONFIG: PaymentConfig = {
  paystackPublicKey: process.env.EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
  stripePublicKey: process.env.EXPO_PUBLIC_STRIPE_PUBLIC_KEY || '',
  defaultCurrency: 'USD',
  supportedCurrencies: ['USD', 'NGN', 'GBP', 'EUR', 'CAD'],
};

class PaymentService {
  private config: PaymentConfig;
  private userLocation: { country?: string; currency?: string } | null = null;

  constructor(config: PaymentConfig = DEFAULT_CONFIG) {
    this.config = config;
  }

  /**
   * Initialize payment service with user location detection
   */
  async initialize(): Promise<void> {
    try {
      await this.detectUserLocation();
    } catch (error) {
      console.warn('Failed to detect user location:', error);
      // Continue with default settings
    }
  }

  /**
   * Detect user location for payment method selection
   */
  private async detectUserLocation(): Promise<void> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        console.warn('Location permission not granted');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Low,
      });

      // Reverse geocode to get country
      const reverseGeocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (reverseGeocode.length > 0) {
        const country = reverseGeocode[0].country || undefined;
        this.userLocation = {
          country,
          currency: this.getCurrencyForCountry(country),
        };
      }
    } catch (error) {
      console.error('Error detecting user location:', error);
    }
  }

  /**
   * Get preferred currency based on country
   */
  private getCurrencyForCountry(country?: string): string {
    if (!country) return this.config.defaultCurrency;

    const currencyMap: Record<string, string> = {
      'Nigeria': 'NGN',
      'United States': 'USD',
      'United Kingdom': 'GBP',
      'Canada': 'CAD',
      'Germany': 'EUR',
      'France': 'EUR',
      'Italy': 'EUR',
      'Spain': 'EUR',
      'Netherlands': 'EUR',
    };

    return currencyMap[country] || this.config.defaultCurrency;
  }

  /**
   * Get recommended payment method based on user location
   */
  getRecommendedPaymentMethod(): PaymentMethod {
    const currency = this.userLocation?.currency || this.config.defaultCurrency;
    const country = this.userLocation?.country;

    // Use Paystack for Nigerian users
    if (country === 'Nigeria' || currency === 'NGN') {
      return PaymentMethod.PAYSTACK;
    }

    // Use Stripe for international users
    return PaymentMethod.STRIPE;
  }

  /**
   * Get available payment methods for user
   */
  getAvailablePaymentMethods(): PaymentMethod[] {
    const methods: PaymentMethod[] = [];
    
    // Always include both methods, but prioritize based on location
    const recommended = this.getRecommendedPaymentMethod();
    
    if (recommended === PaymentMethod.PAYSTACK) {
      methods.push(PaymentMethod.PAYSTACK, PaymentMethod.STRIPE);
    } else {
      methods.push(PaymentMethod.STRIPE, PaymentMethod.PAYSTACK);
    }

    return methods;
  }

  /**
   * Get user's preferred currency
   */
  getPreferredCurrency(): string {
    return this.userLocation?.currency || this.config.defaultCurrency;
  }

  /**
   * Get supported currencies
   */
  getSupportedCurrencies(): string[] {
    return this.config.supportedCurrencies;
  }

  /**
   * Validate payment amount
   */
  validateAmount(amount: number, currency: string): { isValid: boolean; error?: string } {
    if (amount <= 0) {
      return { isValid: false, error: 'Amount must be greater than zero' };
    }

    // Minimum amounts by currency
    const minimumAmounts: Record<string, number> = {
      'USD': 1,
      'NGN': 100,
      'GBP': 1,
      'EUR': 1,
      'CAD': 1,
    };

    const minimum = minimumAmounts[currency] || 1;
    if (amount < minimum) {
      return { 
        isValid: false, 
        error: `Minimum donation amount is ${currency} ${minimum}` 
      };
    }

    // Maximum amounts by currency (for security)
    const maximumAmounts: Record<string, number> = {
      'USD': 10000,
      'NGN': 5000000,
      'GBP': 10000,
      'EUR': 10000,
      'CAD': 10000,
    };

    const maximum = maximumAmounts[currency] || 10000;
    if (amount > maximum) {
      return { 
        isValid: false, 
        error: `Maximum donation amount is ${currency} ${maximum.toLocaleString()}` 
      };
    }

    return { isValid: true };
  }

  /**
   * Format amount for display
   */
  formatAmount(amount: number, currency: string): string {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: currency === 'NGN' ? 0 : 2,
        maximumFractionDigits: currency === 'NGN' ? 0 : 2,
      }).format(amount);
    } catch (error) {
      // Fallback formatting
      return `${currency} ${amount.toLocaleString()}`;
    }
  }

  /**
   * Convert amount between currencies (placeholder - would integrate with exchange rate API)
   */
  async convertCurrency(
    amount: number, 
    fromCurrency: string, 
    toCurrency: string
  ): Promise<number> {
    if (fromCurrency === toCurrency) return amount;

    // Placeholder exchange rates - in production, integrate with a real exchange rate API
    const exchangeRates: Record<string, Record<string, number>> = {
      'USD': { 'NGN': 750, 'GBP': 0.79, 'EUR': 0.85, 'CAD': 1.25 },
      'NGN': { 'USD': 0.00133, 'GBP': 0.00105, 'EUR': 0.00113, 'CAD': 0.00167 },
      'GBP': { 'USD': 1.27, 'NGN': 950, 'EUR': 1.08, 'CAD': 1.58 },
      'EUR': { 'USD': 1.18, 'NGN': 885, 'GBP': 0.93, 'CAD': 1.47 },
      'CAD': { 'USD': 0.80, 'NGN': 600, 'GBP': 0.63, 'EUR': 0.68 },
    };

    const rate = exchangeRates[fromCurrency]?.[toCurrency];
    if (!rate) {
      throw new Error(`Exchange rate not available for ${fromCurrency} to ${toCurrency}`);
    }

    return Math.round(amount * rate * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Process payment with selected method
   */
  async processPayment(
    donationData: DonationData,
    paymentMethod: PaymentMethod
  ): Promise<PaymentResult> {
    try {
      // Validate amount
      const validation = this.validateAmount(donationData.amount, donationData.currency);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      // Create transaction record
      const transaction: PaymentTransaction = {
        id: this.generateTransactionId(),
        donationData,
        paymentMethod,
        status: PaymentStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Process payment based on method
      let result: PaymentResult;
      
      if (paymentMethod === PaymentMethod.PAYSTACK) {
        result = await this.processPaystackPayment(transaction);
      } else if (paymentMethod === PaymentMethod.STRIPE) {
        result = await this.processStripePayment(transaction);
      } else {
        throw new Error('Unsupported payment method');
      }

      // If payment was successful, schedule receipt notification
      if (result.success && result.transactionId) {
        try {
          await notificationScheduler.scheduleDonationReceipt(
            result.transactionId,
            donationData.amount,
            donationData.currency,
            donationData.type
          );
          
          // Show immediate success notification
          notificationService.showSuccess(
            `Your ${donationData.type} donation of ${donationData.currency} ${donationData.amount} has been processed successfully!`,
            'Donation Successful'
          );
        } catch (error) {
          console.error('Failed to schedule donation receipt:', error);
          // Don't throw error as payment was successful
        }
      }

      return result;
    } catch (error) {
      console.error('Payment processing error:', error);
      throw error;
    }
  }

  /**
   * Process payment with Paystack
   */
  private async processPaystackPayment(transaction: PaymentTransaction): Promise<PaymentResult> {
    // This would integrate with Paystack SDK
    // For now, return a mock result
    return {
      success: false,
      transactionId: transaction.id,
      paymentMethod: PaymentMethod.PAYSTACK,
      error: 'Paystack integration not yet implemented',
    };
  }

  /**
   * Process payment with Stripe
   */
  private async processStripePayment(transaction: PaymentTransaction): Promise<PaymentResult> {
    // This would integrate with Stripe SDK
    // For now, return a mock result
    return {
      success: false,
      transactionId: transaction.id,
      paymentMethod: PaymentMethod.STRIPE,
      error: 'Stripe integration not yet implemented',
    };
  }

  /**
   * Generate unique transaction ID
   */
  private generateTransactionId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2);
    return `txn_${timestamp}_${random}`;
  }

  /**
   * Get payment configuration
   */
  getConfig(): PaymentConfig {
    return { ...this.config };
  }

  /**
   * Update payment configuration
   */
  updateConfig(newConfig: Partial<PaymentConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}

// Export singleton instance
export const paymentService = new PaymentService();
export default paymentService;
