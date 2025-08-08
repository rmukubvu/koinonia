import { supabase } from './supabase';
import { PrayerRequest, PrayerResponse, PrayerCategory } from '../utils/prayerModels';
import { aiService } from './aiService';
import { notificationService } from './notificationService';
import { notificationScheduler } from './notificationScheduler';

export interface PrayerStats {
  totalPrayers: number;
  answeredPrayers: number;
  categoryCounts: { [key: string]: number };
  recentActivity: number;
}

class SupabasePrayerService {
  /**
   * Submit a prayer request
   */
  async submitPrayerRequest(prayerRequest: PrayerRequest): Promise<PrayerResponse> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User must be signed in to submit prayer requests');
      }

      // Validate the prayer request
      const validation = aiService.validatePrayerRequest(prayerRequest);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      // Generate AI response
      const prayerResponse = await aiService.generatePrayerResponse(prayerRequest);

      // Save to database
      const { data, error } = await supabase
        .from('prayer_requests')
        .insert({
          user_id: user.id,
          request: prayerRequest.request,
          category: prayerRequest.category,
          response: prayerResponse.generatedPrayer,
          scripture_references: prayerResponse.scriptureReferences?.map(ref => ref.reference) || [],
          is_private: prayerRequest.isPrivate || false,
          is_answered: true, // AI response counts as answered
        })
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to save prayer request: ${error.message}`);
      }

      // Schedule prayer reminder if user wants it
      try {
        const reminderTime = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours later
        await notificationScheduler.schedulePrayerReminder(
          { ...prayerRequest, id: data.id },
          reminderTime
        );
      } catch (error) {
        console.error('Failed to schedule prayer reminder:', error);
        // Don't throw error as prayer submission was successful
      }

      // Show success notification
      notificationService.showSuccess(
        'Your prayer has been submitted and a response has been generated.',
        'Prayer Submitted'
      );

      return prayerResponse;
    } catch (error) {
      console.error('Error submitting prayer request:', error);
      throw error;
    }
  }

  /**
   * Get user's prayer history
   */
  async getPrayerHistory(): Promise<PrayerRequest[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from('prayer_requests')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch prayer history: ${error.message}`);
      }

      return data?.map(this.mapSupabasePrayerToPrayerRequest) || [];
    } catch (error) {
      console.error('Error fetching prayer history:', error);
      throw error;
    }
  }

  /**
   * Get prayer by ID
   */
  async getPrayerById(prayerId: string): Promise<PrayerRequest | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User must be signed in');
      }

      const { data, error } = await supabase
        .from('prayer_requests')
        .select('*')
        .eq('id', prayerId)
        .eq('user_id', user.id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Prayer not found
        }
        throw new Error(`Failed to fetch prayer: ${error.message}`);
      }

      return this.mapSupabasePrayerToPrayerRequest(data);
    } catch (error) {
      console.error('Error fetching prayer:', error);
      throw error;
    }
  }

  /**
   * Update prayer request
   */
  async updatePrayerRequest(prayerId: string, updates: Partial<PrayerRequest>): Promise<PrayerRequest> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User must be signed in');
      }

      const { data, error } = await supabase
        .from('prayer_requests')
        .update({
          request: updates.request,
          category: updates.category,
          is_private: updates.isPrivate,
          updated_at: new Date().toISOString(),
        })
        .eq('id', prayerId)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update prayer: ${error.message}`);
      }

      notificationService.showSuccess('Prayer updated successfully');

      return this.mapSupabasePrayerToPrayerRequest(data);
    } catch (error) {
      console.error('Error updating prayer:', error);
      throw error;
    }
  }

  /**
   * Delete prayer request
   */
  async deletePrayerRequest(prayerId: string): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User must be signed in');
      }

      const { error } = await supabase
        .from('prayer_requests')
        .delete()
        .eq('id', prayerId)
        .eq('user_id', user.id);

      if (error) {
        throw new Error(`Failed to delete prayer: ${error.message}`);
      }

      notificationService.showSuccess('Prayer deleted successfully');
    } catch (error) {
      console.error('Error deleting prayer:', error);
      throw error;
    }
  }

  /**
   * Search prayers
   */
  async searchPrayers(query: string): Promise<PrayerRequest[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from('prayer_requests')
        .select('*')
        .eq('user_id', user.id)
        .or(`request.ilike.%${query}%,response.ilike.%${query}%`)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to search prayers: ${error.message}`);
      }

      return data?.map(this.mapSupabasePrayerToPrayerRequest) || [];
    } catch (error) {
      console.error('Error searching prayers:', error);
      throw error;
    }
  }

  /**
   * Get prayer statistics
   */
  async getPrayerStats(): Promise<PrayerStats> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return {
          totalPrayers: 0,
          answeredPrayers: 0,
          categoryCounts: {},
          recentActivity: 0,
        };
      }

      // Get total prayers
      const { count: totalPrayers } = await supabase
        .from('prayer_requests')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      // Get answered prayers
      const { count: answeredPrayers } = await supabase
        .from('prayer_requests')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_answered', true);

      // Get category counts
      const { data: categoryData } = await supabase
        .from('prayer_requests')
        .select('category')
        .eq('user_id', user.id);

      const categoryCounts: { [key: string]: number } = {};
      categoryData?.forEach(item => {
        categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
      });

      // Get recent activity (prayers in last 7 days)
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { count: recentActivity } = await supabase
        .from('prayer_requests')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', sevenDaysAgo);

      return {
        totalPrayers: totalPrayers || 0,
        answeredPrayers: answeredPrayers || 0,
        categoryCounts,
        recentActivity: recentActivity || 0,
      };
    } catch (error) {
      console.error('Error fetching prayer stats:', error);
      return {
        totalPrayers: 0,
        answeredPrayers: 0,
        categoryCounts: {},
        recentActivity: 0,
      };
    }
  }

  /**
   * Get prayers by category
   */
  async getPrayersByCategory(category: PrayerCategory): Promise<PrayerRequest[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from('prayer_requests')
        .select('*')
        .eq('user_id', user.id)
        .eq('category', category)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch prayers by category: ${error.message}`);
      }

      return data?.map(this.mapSupabasePrayerToPrayerRequest) || [];
    } catch (error) {
      console.error('Error fetching prayers by category:', error);
      throw error;
    }
  }

  /**
   * Mark prayer as answered
   */
  async markPrayerAsAnswered(prayerId: string, testimony?: string): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User must be signed in');
      }

      const updateData: any = {
        is_answered: true,
        updated_at: new Date().toISOString(),
      };

      if (testimony) {
        updateData.response = testimony;
      }

      const { error } = await supabase
        .from('prayer_requests')
        .update(updateData)
        .eq('id', prayerId)
        .eq('user_id', user.id);

      if (error) {
        throw new Error(`Failed to mark prayer as answered: ${error.message}`);
      }

      notificationService.showSuccess(
        'Prayer marked as answered! Praise God!',
        'Prayer Answered'
      );
    } catch (error) {
      console.error('Error marking prayer as answered:', error);
      throw error;
    }
  }

  /**
   * Map Supabase prayer to app PrayerRequest model
   */
  private mapSupabasePrayerToPrayerRequest(supabasePrayer: any): PrayerRequest {
    return {
      id: supabasePrayer.id,
      request: supabasePrayer.request,
      category: supabasePrayer.category as PrayerCategory,
      isAnonymous: supabasePrayer.is_anonymous || false,
      isPrivate: supabasePrayer.is_private || false,
      timestamp: supabasePrayer.created_at,
      response: supabasePrayer.response ? {
        id: `response_${supabasePrayer.id}`,
        prayerRequest: {} as PrayerRequest, // Will be set by the calling function
        generatedPrayer: supabasePrayer.response.generatedPrayer || supabasePrayer.response,
        encouragement: supabasePrayer.response.encouragement || 'God hears your prayers and loves you deeply.',
        scriptureReferences: supabasePrayer.response.scriptureReferences || [],
        timestamp: supabasePrayer.response.timestamp || supabasePrayer.updated_at || supabasePrayer.created_at,
        aiModel: 'gpt-3.5-turbo',
      } : undefined,
      isAnswered: supabasePrayer.is_answered || false,
    };
  }
}

export const supabasePrayerService = new SupabasePrayerService();