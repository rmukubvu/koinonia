// Payment method enumeration
export enum PaymentMethod {
  PAYSTACK = 'paystack',
  STRIPE = 'stripe',
}

// Donation types
export enum DonationType {
  TITHE = 'tithe',
  OFFERING = 'offering',
  BUILDING_FUND = 'building_fund',
  CONFERENCE = 'conference',
  SPECIAL_OFFERING = 'special_offering',
  MISSIONS = 'missions',
  YOUTH_MINISTRY = 'youth_ministry',
  CHILDREN_MINISTRY = 'children_ministry',
}

// Payment transaction status
export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCESS = 'success',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

// Donation data interface
export interface DonationData {
  id?: string;
  amount: number;
  currency: string;
  type: DonationType;
  donorName: string;
  donorEmail: string;
  donorPhone?: string;
  isAnonymous: boolean;
  message?: string;
  dedicatedTo?: string;
  recurringFrequency?: 'weekly' | 'monthly' | 'yearly';
  isRecurring: boolean;
  paymentMethod?: PaymentMethod;
  donorInfo?: any;
  metadata?: any;
  createdAt?: Date;
  updatedAt?: Date;
}

// Payment transaction interface
export interface PaymentTransaction {
  id: string;
  donationData: DonationData;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  paymentReference?: string;
  paymentGatewayResponse?: any;
  failureReason?: string;
  receiptUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Payment result interface
export interface PaymentResult {
  success: boolean;
  transactionId: string;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  receiptUrl?: string;
  error?: string;
  message?: string;
  gatewayResponse?: any;
}

// Paystack specific interfaces
export interface PaystackPaymentData {
  email: string;
  amount: number; // Amount in kobo (NGN) or cents (other currencies)
  currency: string;
  reference: string;
  callback_url?: string;
  metadata?: {
    donationType: DonationType;
    donorName: string;
    isAnonymous: boolean;
    message?: string;
    dedicatedTo?: string;
  };
}

export interface PaystackResponse {
  status: boolean;
  message: string;
  data?: {
    reference: string;
    status: string;
    trans: string;
    transaction: string;
    trxref: string;
    redirecturl?: string;
  };
}

// Stripe specific interfaces
export interface StripePaymentData {
  amount: number; // Amount in cents
  currency: string;
  payment_method_types: string[];
  metadata?: {
    donationType: DonationType;
    donorName: string;
    donorEmail: string;
    isAnonymous: boolean;
    message?: string;
    dedicatedTo?: string;
  };
}

export interface StripeResponse {
  id: string;
  status: string;
  client_secret?: string;
  error?: {
    message: string;
    type: string;
    code?: string;
  };
}

// Donation category interface
export interface DonationCategory {
  id: DonationType;
  name: string;
  description: string;
  icon: string;
  color: string;
  suggestedAmounts: number[];
  isActive: boolean;
  minimumAmount?: number;
  maximumAmount?: number;
}

// Donation history interface
export interface DonationHistory {
  id: string;
  donation: DonationData;
  transaction: PaymentTransaction;
  receiptNumber: string;
  taxDeductible: boolean;
  createdAt: Date;
}

// Donation statistics interface
export interface DonationStats {
  totalDonated: number;
  currency: string;
  donationCount: number;
  averageDonation: number;
  lastDonationDate?: Date;
  favoriteCategory?: DonationType;
  yearlyTotal: number;
  monthlyTotal: number;
}

// Recurring donation interface
export interface RecurringDonation {
  id: string;
  donationData: DonationData;
  frequency: 'weekly' | 'monthly' | 'yearly';
  nextPaymentDate: Date;
  isActive: boolean;
  paymentMethod: PaymentMethod;
  createdAt: Date;
  updatedAt: Date;
  lastPaymentDate?: Date;
  failedAttempts: number;
}

// Payment method configuration
export interface PaymentMethodConfig {
  method: PaymentMethod;
  isEnabled: boolean;
  supportedCurrencies: string[];
  minimumAmount: Record<string, number>;
  maximumAmount: Record<string, number>;
  processingFee: Record<string, number>; // Percentage
  displayName: string;
  description: string;
  icon: string;
}

// Utility functions for payment models
export const getDonationTypeDisplayName = (type: DonationType): string => {
  const displayNames: Record<DonationType, string> = {
    [DonationType.TITHE]: 'Tithe',
    [DonationType.OFFERING]: 'Offering',
    [DonationType.BUILDING_FUND]: 'Building Fund',
    [DonationType.CONFERENCE]: 'Conference',
    [DonationType.SPECIAL_OFFERING]: 'Special Offering',
    [DonationType.MISSIONS]: 'Missions',
    [DonationType.YOUTH_MINISTRY]: 'Youth Ministry',
    [DonationType.CHILDREN_MINISTRY]: 'Children Ministry',
  };
  return displayNames[type];
};

export const getDonationTypeIcon = (type: DonationType): string => {
  const icons: Record<DonationType, string> = {
    [DonationType.TITHE]: '💰',
    [DonationType.OFFERING]: '🙏',
    [DonationType.BUILDING_FUND]: '🏗️',
    [DonationType.CONFERENCE]: '🎤',
    [DonationType.SPECIAL_OFFERING]: '✨',
    [DonationType.MISSIONS]: '🌍',
    [DonationType.YOUTH_MINISTRY]: '👥',
    [DonationType.CHILDREN_MINISTRY]: '👶',
  };
  return icons[type];
};

export const getDonationTypeColor = (type: DonationType): string => {
  const colors: Record<DonationType, string> = {
    [DonationType.TITHE]: '#4CAF50',
    [DonationType.OFFERING]: '#2196F3',
    [DonationType.BUILDING_FUND]: '#FF9800',
    [DonationType.CONFERENCE]: '#9C27B0',
    [DonationType.SPECIAL_OFFERING]: '#E91E63',
    [DonationType.MISSIONS]: '#00BCD4',
    [DonationType.YOUTH_MINISTRY]: '#8BC34A',
    [DonationType.CHILDREN_MINISTRY]: '#FFEB3B',
  };
  return colors[type];
};

export const getPaymentStatusDisplayName = (status: PaymentStatus): string => {
  const displayNames: Record<PaymentStatus, string> = {
    [PaymentStatus.PENDING]: 'Pending',
    [PaymentStatus.PROCESSING]: 'Processing',
    [PaymentStatus.SUCCESS]: 'Successful',
    [PaymentStatus.FAILED]: 'Failed',
    [PaymentStatus.CANCELLED]: 'Cancelled',
    [PaymentStatus.REFUNDED]: 'Refunded',
  };
  return displayNames[status];
};

export const getPaymentStatusColor = (status: PaymentStatus): string => {
  const colors: Record<PaymentStatus, string> = {
    [PaymentStatus.PENDING]: '#FF9800',
    [PaymentStatus.PROCESSING]: '#2196F3',
    [PaymentStatus.SUCCESS]: '#4CAF50',
    [PaymentStatus.FAILED]: '#F44336',
    [PaymentStatus.CANCELLED]: '#9E9E9E',
    [PaymentStatus.REFUNDED]: '#607D8B',
  };
  return colors[status];
};

// Default donation categories
export const DEFAULT_DONATION_CATEGORIES: DonationCategory[] = [
  {
    id: DonationType.TITHE,
    name: 'Tithe',
    description: 'Your faithful tithe offering',
    icon: '💰',
    color: '#4CAF50',
    suggestedAmounts: [50, 100, 200, 500],
    isActive: true,
  },
  {
    id: DonationType.OFFERING,
    name: 'Offering',
    description: 'General church offering',
    icon: '🙏',
    color: '#2196F3',
    suggestedAmounts: [20, 50, 100, 200],
    isActive: true,
  },
  {
    id: DonationType.BUILDING_FUND,
    name: 'Building Fund',
    description: 'Support church building projects',
    icon: '🏗️',
    color: '#FF9800',
    suggestedAmounts: [100, 250, 500, 1000],
    isActive: true,
  },
  {
    id: DonationType.CONFERENCE,
    name: 'Conference',
    description: 'Support church conferences and events',
    icon: '🎤',
    color: '#9C27B0',
    suggestedAmounts: [50, 100, 200, 300],
    isActive: true,
  },
  {
    id: DonationType.MISSIONS,
    name: 'Missions',
    description: 'Support missionary work worldwide',
    icon: '🌍',
    color: '#00BCD4',
    suggestedAmounts: [25, 50, 100, 250],
    isActive: true,
  },
  {
    id: DonationType.YOUTH_MINISTRY,
    name: 'Youth Ministry',
    description: 'Support youth programs and activities',
    icon: '👥',
    color: '#8BC34A',
    suggestedAmounts: [20, 50, 100, 150],
    isActive: true,
  },
];

// Validation functions
export const validateDonationAmount = (
  amount: number,
  currency: string,
  category?: DonationCategory
): { isValid: boolean; error?: string } => {
  if (amount <= 0) {
    return { isValid: false, error: 'Amount must be greater than zero' };
  }

  // Check category-specific limits
  if (category) {
    if (category.minimumAmount && amount < category.minimumAmount) {
      return {
        isValid: false,
        error: `Minimum amount for ${category.name} is ${currency} ${category.minimumAmount}`,
      };
    }

    if (category.maximumAmount && amount > category.maximumAmount) {
      return {
        isValid: false,
        error: `Maximum amount for ${category.name} is ${currency} ${category.maximumAmount}`,
      };
    }
  }

  return { isValid: true };
};

export const formatDonationAmount = (amount: number, currency: string): string => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: currency === 'NGN' ? 0 : 2,
      maximumFractionDigits: currency === 'NGN' ? 0 : 2,
    }).format(amount);
  } catch (error) {
    return `${currency} ${amount.toLocaleString()}`;
  }
};

export const generateReceiptNumber = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `RCP-${timestamp}-${random}`;
};
