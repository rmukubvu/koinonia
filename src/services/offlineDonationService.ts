import { DonationData, PaymentTransaction, DonationType, PaymentMethod } from '@/utils/paymentModels';
import { offlineService, OfflineAction } from './offlineService';
import { paymentService } from './paymentService';
import { storageService } from './storage';

export interface OfflineDonationServiceInterface {
  processDonation(donation: DonationData): Promise<PaymentTransaction | null>;
  getDonationHistory(): Promise<DonationData[]>;
  syncDonations(): Promise<void>;
  getPendingDonations(): Promise<OfflineAction[]>;
  clearDonationHistory(): Promise<void>;
}

interface QueuedDonation extends DonationData {
  queuedAt: Date;
  retryCount: number;
  status: 'pending' | 'failed' | 'expired';
  paymentMethod?: PaymentMethod;
}

class OfflineDonationService implements OfflineDonationServiceInterface {
  private readonly STORAGE_KEY = '@offline_donations';
  private readonly DONATION_EXPIRY_HOURS = 24; // Donations expire after 24 hours

  async processDonation(donation: DonationData): Promise<PaymentTransaction | null> {
    const isOnline = await offlineService.isOnline();
    
    if (isOnline) {
      try {
        // Try to process donation online
        const response = await paymentService.processPayment(donation, PaymentMethod.PAYSTACK);
        
        // Cache successful donation
        await this.cacheDonation({
          ...donation,
          queuedAt: new Date(),
          retryCount: 0,
          status: 'pending' as const,
        });
        
        // Convert PaymentResult to PaymentTransaction format
        return {
          id: response.transactionId || 'temp_id',
          donationData: donation,
          status: response.success ? 'success' : 'failed',
          createdAt: new Date(),
          updatedAt: new Date(),
        } as PaymentTransaction;
      } catch (error) {
        console.warn('Failed to process donation online, queuing for later:', error);
        // Queue for offline processing
        await this.queueDonation(donation);
        return null;
      }
    } else {
      // Offline: queue the donation
      await this.queueDonation(donation);
      return null;
    }
  }

  async getDonationHistory(): Promise<DonationData[]> {
    try {
      // Get queued donations
      const queuedDonations = await this.getQueuedDonations();
      
      // Filter out expired donations
      const validDonations = queuedDonations.filter(donation => 
        !this.isDonationExpired(donation)
      );
      
      // Convert to DonationData format
      const donationHistory: DonationData[] = validDonations.map(donation => ({
        id: donation.id,
        amount: donation.amount,
        currency: donation.currency,
        type: donation.type,
        donorName: donation.donorName,
        donorEmail: donation.donorEmail,
        donorPhone: donation.donorPhone,
        isAnonymous: donation.isAnonymous,
        message: donation.message,
        dedicatedTo: donation.dedicatedTo,
        recurringFrequency: donation.recurringFrequency,
        isRecurring: donation.isRecurring,
        createdAt: donation.createdAt,
        updatedAt: donation.updatedAt,
      }));
      
      // Sort by created date (newest first)
      donationHistory.sort((a, b) => {
        const aTime = a.createdAt?.getTime() || 0;
        const bTime = b.createdAt?.getTime() || 0;
        return bTime - aTime;
      });
      
      return donationHistory;
    } catch (error) {
      console.error('Error getting donation history:', error);
      return [];
    }
  }

  async syncDonations(): Promise<void> {
    const isOnline = await offlineService.isOnline();
    
    if (!isOnline) {
      console.log('Cannot sync donations: device is offline');
      return;
    }

    try {
      console.log('Syncing donations...');
      
      const queuedDonations = await this.getQueuedDonations();
      const validDonations = queuedDonations.filter(donation => 
        !this.isDonationExpired(donation) && donation.status === 'pending'
      );
      
      if (validDonations.length === 0) {
        console.log('No valid donations to sync');
        await this.cleanupExpiredDonations();
        return;
      }

      let syncedCount = 0;
      let failedCount = 0;

      for (const queuedDonation of validDonations) {
        try {
          // Process the queued donation
          const response = await paymentService.processPayment(queuedDonation, queuedDonation.paymentMethod || PaymentMethod.PAYSTACK);
          
          if (response.success) {
            // Remove from queue on success
            await this.removeQueuedDonation(queuedDonation);
            syncedCount++;
            console.log(`Synced donation: ${queuedDonation.type} - ${queuedDonation.amount} ${queuedDonation.currency}`);
          } else {
            // Mark as failed
            queuedDonation.status = 'failed';
            queuedDonation.retryCount++;
            await this.updateQueuedDonation(queuedDonation);
            failedCount++;
          }
        } catch (error) {
          console.warn(`Failed to sync donation:`, error);
          
          // Increment retry count
          queuedDonation.retryCount++;
          
          if (queuedDonation.retryCount >= 3) {
            // Mark as failed after max retries
            queuedDonation.status = 'failed';
          }
          
          await this.updateQueuedDonation(queuedDonation);
          failedCount++;
        }
      }
      
      // Clean up expired donations
      await this.cleanupExpiredDonations();
      
      console.log(`Donation sync completed: ${syncedCount} synced, ${failedCount} failed`);
    } catch (error) {
      console.error('Error syncing donations:', error);
      throw error;
    }
  }

  async getPendingDonations(): Promise<OfflineAction[]> {
    try {
      const queuedDonations = await this.getQueuedDonations();
      const validDonations = queuedDonations.filter(donation => 
        !this.isDonationExpired(donation) && donation.status === 'pending'
      );
      
      return validDonations.map(donation => ({
        id: `donation_${donation.queuedAt.getTime()}`,
        type: 'donation' as const,
        data: donation,
        timestamp: donation.queuedAt,
        retryCount: donation.retryCount,
        maxRetries: 3,
      }));
    } catch (error) {
      console.error('Error getting pending donations:', error);
      return [];
    }
  }

  async clearDonationHistory(): Promise<void> {
    try {
      await this.clearQueuedDonations();
      console.log('Donation history cleared');
    } catch (error) {
      console.error('Error clearing donation history:', error);
      throw error;
    }
  }

  // Private helper methods
  private async queueDonation(donation: DonationData): Promise<void> {
    try {
      const queuedDonations = await this.getQueuedDonations();
      
      const queuedDonation: QueuedDonation = {
        ...donation,
        queuedAt: new Date(),
        retryCount: 0,
        status: 'pending',
      };
      
      queuedDonations.push(queuedDonation);
      
      await storageService.setItem(this.STORAGE_KEY, queuedDonations);
      
      console.log('Donation queued for offline processing');
    } catch (error) {
      console.error('Error queuing donation:', error);
      throw error;
    }
  }

  private async getQueuedDonations(): Promise<QueuedDonation[]> {
    try {
      const queuedDonations = await storageService.getItem<QueuedDonation[]>(this.STORAGE_KEY);
      
      if (!queuedDonations) {
        return [];
      }
      
      // Parse dates
      return queuedDonations.map(donation => ({
        ...donation,
        queuedAt: new Date(donation.queuedAt),
      }));
    } catch (error) {
      console.error('Error getting queued donations:', error);
      return [];
    }
  }

  private async removeQueuedDonation(donationToRemove: QueuedDonation): Promise<void> {
    try {
      const queuedDonations = await this.getQueuedDonations();
      
      const filteredDonations = queuedDonations.filter(
        donation => donation.queuedAt.getTime() !== donationToRemove.queuedAt.getTime()
      );
      
      await storageService.setItem(this.STORAGE_KEY, filteredDonations);
    } catch (error) {
      console.error('Error removing queued donation:', error);
      throw error;
    }
  }

  private async updateQueuedDonation(updatedDonation: QueuedDonation): Promise<void> {
    try {
      const queuedDonations = await this.getQueuedDonations();
      
      const updatedDonations = queuedDonations.map(donation =>
        donation.queuedAt.getTime() === updatedDonation.queuedAt.getTime()
          ? updatedDonation
          : donation
      );
      
      await storageService.setItem(this.STORAGE_KEY, updatedDonations);
    } catch (error) {
      console.error('Error updating queued donation:', error);
      throw error;
    }
  }

  private async clearQueuedDonations(): Promise<void> {
    try {
      await storageService.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing queued donations:', error);
      throw error;
    }
  }

  private isDonationExpired(donation: QueuedDonation): boolean {
    const now = new Date();
    const expiryTime = new Date(donation.queuedAt);
    expiryTime.setHours(expiryTime.getHours() + this.DONATION_EXPIRY_HOURS);
    
    return now > expiryTime;
  }

  private async cleanupExpiredDonations(): Promise<void> {
    try {
      const queuedDonations = await this.getQueuedDonations();
      const validDonations = queuedDonations.filter(donation => 
        !this.isDonationExpired(donation)
      );
      
      if (validDonations.length !== queuedDonations.length) {
        await storageService.setItem(this.STORAGE_KEY, validDonations);
        console.log(`Cleaned up ${queuedDonations.length - validDonations.length} expired donations`);
      }
    } catch (error) {
      console.error('Error cleaning up expired donations:', error);
    }
  }

  private async cacheDonation(donation: QueuedDonation): Promise<void> {
    try {
      // This could be expanded to cache successful donations for history
      console.log('Donation cached for history');
    } catch (error) {
      console.error('Error caching donation:', error);
    }
  }

  // Helper method to get offline donation statistics
  async getOfflineDonationStats(): Promise<{
    totalQueued: number;
    totalPending: number;
    totalFailed: number;
    totalExpired: number;
    typeCounts: Record<string, number>;
    totalAmount: Record<string, number>; // by currency
  }> {
    try {
      const queuedDonations = await this.getQueuedDonations();
      
      const stats = {
        totalQueued: queuedDonations.length,
        totalPending: 0,
        totalFailed: 0,
        totalExpired: 0,
        typeCounts: {} as Record<string, number>,
        totalAmount: {} as Record<string, number>,
      };
      
      queuedDonations.forEach(donation => {
        // Count by status
        if (this.isDonationExpired(donation)) {
          stats.totalExpired++;
        } else if (donation.status === 'pending') {
          stats.totalPending++;
        } else if (donation.status === 'failed') {
          stats.totalFailed++;
        }
        
        // Count by type
        const type = donation.type || 'general';
        stats.typeCounts[type] = (stats.typeCounts[type] || 0) + 1;
        
        // Sum by currency
        const currency = donation.currency || 'USD';
        stats.totalAmount[currency] = (stats.totalAmount[currency] || 0) + donation.amount;
      });
      
      return stats;
    } catch (error) {
      console.error('Error getting offline donation stats:', error);
      return {
        totalQueued: 0,
        totalPending: 0,
        totalFailed: 0,
        totalExpired: 0,
        typeCounts: {},
        totalAmount: {},
      };
    }
  }
}

// Export singleton instance
export const offlineDonationService = new OfflineDonationService();