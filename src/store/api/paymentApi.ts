import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { 
  DonationData, 
  PaymentTransaction, 
  PaymentResult, 
  DonationHistory, 
  DonationStats,
  RecurringDonation,
  PaymentMethod,
  DonationType 
} from '@/utils/paymentModels';

// Base query configuration
const baseQuery = fetchBaseQuery({
  baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.koinoniaglobal.org',
  prepareHeaders: (headers, { getState }) => {
    // Add authentication headers if needed
    const token = (getState() as any)?.auth?.token;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    headers.set('content-type', 'application/json');
    return headers;
  },
});

// Payment API slice
export const paymentApi = createApi({
  reducerPath: 'paymentApi',
  baseQuery,
  tagTypes: ['Donation', 'Transaction', 'DonationHistory', 'RecurringDonation'],
  endpoints: (builder) => ({
    // Process donation payment
    processDonation: builder.mutation<PaymentResult, {
      donationData: DonationData;
      paymentMethod: PaymentMethod;
    }>({
      query: ({ donationData, paymentMethod }) => ({
        url: '/donations/process',
        method: 'POST',
        body: { donationData, paymentMethod },
      }),
      invalidatesTags: ['Donation', 'DonationHistory'],
    }),

    // Initialize Paystack payment
    initializePaystackPayment: builder.mutation<{
      authorization_url: string;
      access_code: string;
      reference: string;
    }, DonationData>({
      query: (donationData) => ({
        url: '/payments/paystack/initialize',
        method: 'POST',
        body: donationData,
      }),
    }),

    // Verify Paystack payment
    verifyPaystackPayment: builder.mutation<PaymentResult, {
      reference: string;
      donationId: string;
    }>({
      query: ({ reference, donationId }) => ({
        url: '/payments/paystack/verify',
        method: 'POST',
        body: { reference, donationId },
      }),
      invalidatesTags: ['Donation', 'DonationHistory'],
    }),

    // Initialize Stripe payment
    initializeStripePayment: builder.mutation<{
      client_secret: string;
      payment_intent_id: string;
    }, DonationData>({
      query: (donationData) => ({
        url: '/payments/stripe/initialize',
        method: 'POST',
        body: donationData,
      }),
    }),

    // Confirm Stripe payment
    confirmStripePayment: builder.mutation<PaymentResult, {
      payment_intent_id: string;
      donationId: string;
    }>({
      query: ({ payment_intent_id, donationId }) => ({
        url: '/payments/stripe/confirm',
        method: 'POST',
        body: { payment_intent_id, donationId },
      }),
      invalidatesTags: ['Donation', 'DonationHistory'],
    }),

    // Get donation history
    getDonationHistory: builder.query<{
      donations: DonationHistory[];
      total: number;
      hasMore: boolean;
    }, {
      page?: number;
      limit?: number;
      type?: DonationType;
      startDate?: string;
      endDate?: string;
    }>({
      query: ({ page = 1, limit = 20, type, startDate, endDate }) => ({
        url: '/donations/history',
        params: { page, limit, type, startDate, endDate },
      }),
      providesTags: ['DonationHistory'],
    }),

    // Get donation statistics
    getDonationStats: builder.query<DonationStats, {
      period?: 'month' | 'year' | 'all';
    }>({
      query: ({ period = 'year' }) => ({
        url: '/donations/stats',
        params: { period },
      }),
      providesTags: ['Donation'],
    }),

    // Get single donation by ID
    getDonation: builder.query<DonationHistory, string>({
      query: (donationId) => `/donations/${donationId}`,
      providesTags: (result, error, id) => [{ type: 'Donation', id }],
    }),

    // Create recurring donation
    createRecurringDonation: builder.mutation<RecurringDonation, {
      donationData: DonationData;
      frequency: 'weekly' | 'monthly' | 'yearly';
      paymentMethod: PaymentMethod;
    }>({
      query: (recurringData) => ({
        url: '/donations/recurring',
        method: 'POST',
        body: recurringData,
      }),
      invalidatesTags: ['RecurringDonation'],
    }),

    // Get recurring donations
    getRecurringDonations: builder.query<RecurringDonation[], void>({
      query: () => '/donations/recurring',
      providesTags: ['RecurringDonation'],
    }),

    // Update recurring donation
    updateRecurringDonation: builder.mutation<RecurringDonation, {
      id: string;
      updates: Partial<RecurringDonation>;
    }>({
      query: ({ id, updates }) => ({
        url: `/donations/recurring/${id}`,
        method: 'PATCH',
        body: updates,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'RecurringDonation', id },
        'RecurringDonation',
      ],
    }),

    // Cancel recurring donation
    cancelRecurringDonation: builder.mutation<void, string>({
      query: (id) => ({
        url: `/donations/recurring/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [
        { type: 'RecurringDonation', id },
        'RecurringDonation',
      ],
    }),

    // Get payment transaction
    getTransaction: builder.query<PaymentTransaction, string>({
      query: (transactionId) => `/transactions/${transactionId}`,
      providesTags: (result, error, id) => [{ type: 'Transaction', id }],
    }),

    // Retry failed payment
    retryPayment: builder.mutation<PaymentResult, {
      transactionId: string;
      paymentMethod?: PaymentMethod;
    }>({
      query: ({ transactionId, paymentMethod }) => ({
        url: `/transactions/${transactionId}/retry`,
        method: 'POST',
        body: { paymentMethod },
      }),
      invalidatesTags: (result, error, { transactionId }) => [
        { type: 'Transaction', id: transactionId },
        'DonationHistory',
      ],
    }),

    // Download donation receipt
    downloadReceipt: builder.mutation<{ receiptUrl: string }, string>({
      query: (donationId) => ({
        url: `/donations/${donationId}/receipt`,
        method: 'POST',
      }),
    }),

    // Get supported currencies
    getSupportedCurrencies: builder.query<{
      currencies: string[];
      exchangeRates: Record<string, Record<string, number>>;
    }, void>({
      query: () => '/payments/currencies',
    }),

    // Convert currency
    convertCurrency: builder.query<{
      convertedAmount: number;
      exchangeRate: number;
    }, {
      amount: number;
      fromCurrency: string;
      toCurrency: string;
    }>({
      query: ({ amount, fromCurrency, toCurrency }) => ({
        url: '/payments/convert',
        params: { amount, from: fromCurrency, to: toCurrency },
      }),
    }),

    // Validate donation amount
    validateDonationAmount: builder.query<{
      isValid: boolean;
      error?: string;
      suggestedAmount?: number;
    }, {
      amount: number;
      currency: string;
      type: DonationType;
      paymentMethod: PaymentMethod;
    }>({
      query: ({ amount, currency, type, paymentMethod }) => ({
        url: '/donations/validate',
        params: { amount, currency, type, paymentMethod },
      }),
    }),

    // Get donation categories with suggested amounts
    getDonationCategories: builder.query<{
      id: DonationType;
      name: string;
      description: string;
      icon: string;
      color: string;
      suggestedAmounts: Record<string, number[]>; // Currency -> amounts
      isActive: boolean;
      minimumAmount?: Record<string, number>;
      maximumAmount?: Record<string, number>;
    }[], void>({
      query: () => '/donations/categories',
    }),

    // Search donations
    searchDonations: builder.query<{
      donations: DonationHistory[];
      total: number;
    }, {
      query: string;
      filters?: {
        type?: DonationType;
        status?: string;
        dateRange?: { start: string; end: string };
        amountRange?: { min: number; max: number };
      };
    }>({
      query: ({ query, filters }) => ({
        url: '/donations/search',
        params: { q: query, ...filters },
      }),
      providesTags: ['DonationHistory'],
    }),

    // Export donation history
    exportDonationHistory: builder.mutation<{
      downloadUrl: string;
      expiresAt: string;
    }, {
      format: 'pdf' | 'csv' | 'excel';
      filters?: {
        startDate?: string;
        endDate?: string;
        type?: DonationType;
      };
    }>({
      query: ({ format, filters }) => ({
        url: '/donations/export',
        method: 'POST',
        body: { format, filters },
      }),
    }),
  }),
});

// Export hooks for use in components
export const {
  useProcessDonationMutation,
  useInitializePaystackPaymentMutation,
  useVerifyPaystackPaymentMutation,
  useInitializeStripePaymentMutation,
  useConfirmStripePaymentMutation,
  useGetDonationHistoryQuery,
  useGetDonationStatsQuery,
  useGetDonationQuery,
  useCreateRecurringDonationMutation,
  useGetRecurringDonationsQuery,
  useUpdateRecurringDonationMutation,
  useCancelRecurringDonationMutation,
  useGetTransactionQuery,
  useRetryPaymentMutation,
  useDownloadReceiptMutation,
  useGetSupportedCurrenciesQuery,
  useConvertCurrencyQuery,
  useValidateDonationAmountQuery,
  useGetDonationCategoriesQuery,
  useSearchDonationsQuery,
  useExportDonationHistoryMutation,
} = paymentApi;

export default paymentApi;
