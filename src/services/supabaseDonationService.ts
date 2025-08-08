import { supabase } from './supabase';
import { DonationData, PaymentTransaction, PaymentResult, PaymentMethod } from '../utils/paymentModels';
import { notificationService } from './notificationService';
import { notificationScheduler } from './notificationScheduler';

export interface DonationHistory {
  id: string;
  amount: number;
  currency: string;
  type: string;
  status: string;
  transactionId: string;
  donorInfo: any;
  createdAt: Date;
}

export interface DonationStats {
  totalDonations: number;
  totalAmount: { [currency: string]: number };
  typeCounts: { [type: string]: number };
  recentDonations: number;
}

class SupabaseDonationService {
  /**
   * Process donation and save to database
   */
  async processDonation(donationData: DonationData): Promise<PaymentResult> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User must be signed in to make donations');
      }

      // Generate transaction ID
      const transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Save donation to database
      const { data, error } = await supabase
        .from('donations')
        .insert({
          user_id: user.id,
          amount: donationData.amount,
          currency: donationData.currency,
          type: donationData.type,
          payment_method: donationData.paymentMethod === 'paystack' ? 'paystack' : 'stripe',
          transaction_id: transactionId,
          status: 'completed', // For demo purposes, mark as completed
          donor_info: donationData.donorInfo,
          metadata: donationData.metadata,
        })
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to save donation: ${error.message}`);
      }

      // Schedule donation receipt notification
      try {
        await notificationScheduler.scheduleDonationReceipt(
          transactionId,
          donationData.amount,
          donationData.currency,
          donationData.type
        );
      } catch (error) {
        console.error('Failed to schedule donation receipt:', error);
        // Don't throw error as donation was successful
      }

      // Show success notification
      notificationService.showSuccess(
        `Your ${donationData.type} donation of ${donationData.currency} ${donationData.amount} has been processed successfully!`,
        'Donation Successful'
      );

      return {
        success: true,
        transactionId,
        message: 'Donation processed successfully',
        paymentMethod: donationData.paymentMethod || PaymentMethod.PAYSTACK,
      };
    } catch (error) {
      console.error('Error processing donation:', error);
      throw error;
    }
  }

  /**
   * Get user's donation history
   */
  async getDonationHistory(): Promise<DonationHistory[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from('donations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch donation history: ${error.message}`);
      }

      return data?.map(donation => ({
        id: donation.id,
        amount: donation.amount,
        currency: donation.currency,
        type: donation.type,
        status: donation.status,
        transactionId: donation.transaction_id,
        donorInfo: donation.donor_info,
        createdAt: new Date(donation.created_at),
      })) || [];
    } catch (error) {
      console.error('Error fetching donation history:', error);
      throw error;
    }
  }

  /**
   * Get donation by transaction ID
   */
  async getDonationByTransactionId(transactionId: string): Promise<DonationHistory | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User must be signed in');
      }

      const { data, error } = await supabase
        .from('donations')
        .select('*')
        .eq('transaction_id', transactionId)
        .eq('user_id', user.id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Donation not found
        }
        throw new Error(`Failed to fetch donation: ${error.message}`);
      }

      return {
        id: data.id,
        amount: data.amount,
        currency: data.currency,
        type: data.type,
        status: data.status,
        transactionId: data.transaction_id,
        donorInfo: data.donor_info,
        createdAt: new Date(data.created_at),
      };
    } catch (error) {
      console.error('Error fetching donation:', error);
      throw error;
    }
  }

  /**
   * Get donation statistics
   */
  async getDonationStats(): Promise<DonationStats> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return {
          totalDonations: 0,
          totalAmount: {},
          typeCounts: {},
          recentDonations: 0,
        };
      }

      // Get all donations for the user
      const { data, error } = await supabase
        .from('donations')
        .select('amount, currency, type, created_at')
        .eq('user_id', user.id)
        .eq('status', 'completed');

      if (error) {
        throw new Error(`Failed to fetch donation stats: ${error.message}`);
      }

      const donations = data || [];
      const totalDonations = donations.length;
      const totalAmount: { [currency: string]: number } = {};
      const typeCounts: { [type: string]: number } = {};

      // Calculate totals
      donations.forEach(donation => {
        // Sum by currency
        totalAmount[donation.currency] = (totalAmount[donation.currency] || 0) + donation.amount;
        
        // Count by type
        typeCounts[donation.type] = (typeCounts[donation.type] || 0) + 1;
      });

      // Get recent donations (last 30 days)
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const recentDonations = donations.filter(
        donation => new Date(donation.created_at) >= new Date(thirtyDaysAgo)
      ).length;

      return {
        totalDonations,
        totalAmount,
        typeCounts,
        recentDonations,
      };
    } catch (error) {
      console.error('Error fetching donation stats:', error);
      return {
        totalDonations: 0,
        totalAmount: {},
        typeCounts: {},
        recentDonations: 0,
      };
    }
  }

  /**
   * Get donations by type
   */
  async getDonationsByType(type: string): Promise<DonationHistory[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from('donations')
        .select('*')
        .eq('user_id', user.id)
        .eq('type', type)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch donations by type: ${error.message}`);
      }

      return data?.map(donation => ({
        id: donation.id,
        amount: donation.amount,
        currency: donation.currency,
        type: donation.type,
        status: donation.status,
        transactionId: donation.transaction_id,
        donorInfo: donation.donor_info,
        createdAt: new Date(donation.created_at),
      })) || [];
    } catch (error) {
      console.error('Error fetching donations by type:', error);
      throw error;
    }
  }

  /**
   * Update donation status (for payment processing)
   */
  async updateDonationStatus(transactionId: string, status: 'pending' | 'completed' | 'failed' | 'refunded'): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User must be signed in');
      }

      const { error } = await supabase
        .from('donations')
        .update({
          status,
          updated_at: new Date().toISOString(),
        })
        .eq('transaction_id', transactionId)
        .eq('user_id', user.id);

      if (error) {
        throw new Error(`Failed to update donation status: ${error.message}`);
      }

      // Show notification based on status
      switch (status) {
        case 'completed':
          notificationService.showSuccess('Donation completed successfully!');
          break;
        case 'failed':
          notificationService.showError('Donation failed. Please try again.');
          break;
        case 'refunded':
          notificationService.showInfo('Donation has been refunded.');
          break;
      }
    } catch (error) {
      console.error('Error updating donation status:', error);
      throw error;
    }
  }

  /**
   * Get donation receipt data
   */
  async getDonationReceipt(transactionId: string): Promise<any> {
    try {
      const donation = await this.getDonationByTransactionId(transactionId);
      
      if (!donation) {
        throw new Error('Donation not found');
      }

      // Get user info
      const { data: { user } } = await supabase.auth.getUser();
      const { data: userProfile } = await supabase
        .from('users')
        .select('name, email')
        .eq('id', user?.id)
        .single();

      return {
        transactionId: donation.transactionId,
        amount: donation.amount,
        currency: donation.currency,
        type: donation.type,
        status: donation.status,
        donorName: userProfile?.name || 'Anonymous',
        donorEmail: userProfile?.email,
        donationDate: donation.createdAt,
        receiptNumber: `RCP_${donation.transactionId}`,
        organizationName: 'Koinonia Global',
        organizationAddress: '123 Church Street, City, State 12345',
        taxDeductible: true,
      };
    } catch (error) {
      console.error('Error generating donation receipt:', error);
      throw error;
    }
  }

  /**
   * Search donations
   */
  async searchDonations(query: string): Promise<DonationHistory[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from('donations')
        .select('*')
        .eq('user_id', user.id)
        .or(`type.ilike.%${query}%,transaction_id.ilike.%${query}%`)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to search donations: ${error.message}`);
      }

      return data?.map(donation => ({
        id: donation.id,
        amount: donation.amount,
        currency: donation.currency,
        type: donation.type,
        status: donation.status,
        transactionId: donation.transaction_id,
        donorInfo: donation.donor_info,
        createdAt: new Date(donation.created_at),
      })) || [];
    } catch (error) {
      console.error('Error searching donations:', error);
      throw error;
    }
  }
}

export const supabaseDonationService = new SupabaseDonationService();