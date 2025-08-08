import { supabase } from './supabase';
import { FeedbackData } from '../components/common/FeedbackModal';
import { notificationService } from './notificationService';

export interface FeedbackHistory {
  id: string;
  type: 'bug' | 'feature' | 'general';
  rating: number;
  message: string;
  email?: string;
  context?: Record<string, any>;
  createdAt: Date;
}

class SupabaseFeedbackService {
  /**
   * Submit feedback to Supabase
   */
  async submitFeedback(feedback: FeedbackData): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { data, error } = await supabase
        .from('feedback')
        .insert({
          user_id: user?.id || null, // Allow anonymous feedback
          type: feedback.type,
          rating: feedback.rating,
          message: feedback.message,
          email: feedback.email,
          context: feedback.context,
        })
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to submit feedback: ${error.message}`);
      }

      // Show success notification
      notificationService.showSuccess(
        'Thank you for your feedback! We appreciate your input.',
        'Feedback Submitted'
      );

      console.log('Feedback submitted successfully:', data.id);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      throw error;
    }
  }

  /**
   * Get user's feedback history
   */
  async getFeedbackHistory(): Promise<FeedbackHistory[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from('feedback')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Failed to fetch feedback history: ${error.message}`);
      }

      return data?.map(feedback => ({
        id: feedback.id,
        type: feedback.type,
        rating: feedback.rating,
        message: feedback.message,
        email: feedback.email,
        context: feedback.context,
        createdAt: new Date(feedback.created_at),
      })) || [];
    } catch (error) {
      console.error('Error fetching feedback history:', error);
      return [];
    }
  }

  /**
   * Quick bug report
   */
  async reportBug(message: string, context?: Record<string, any>): Promise<void> {
    return this.submitFeedback({
      type: 'bug',
      rating: 1, // Bugs are typically low rating
      message,
      context,
    });
  }

  /**
   * Quick feature request
   */
  async requestFeature(message: string, context?: Record<string, any>): Promise<void> {
    return this.submitFeedback({
      type: 'feature',
      rating: 4, // Feature requests are typically positive
      message,
      context,
    });
  }

  /**
   * Quick general feedback
   */
  async sendGeneralFeedback(message: string, rating: number, context?: Record<string, any>): Promise<void> {
    return this.submitFeedback({
      type: 'general',
      rating,
      message,
      context,
    });
  }

  /**
   * Get feedback statistics (for admin use)
   */
  async getFeedbackStats(): Promise<{
    totalFeedback: number;
    averageRating: number;
    typeCounts: { [key: string]: number };
    recentFeedback: number;
  }> {
    try {
      // Note: This would typically be restricted to admin users
      const { data, error } = await supabase
        .from('feedback')
        .select('type, rating, created_at');

      if (error) {
        throw new Error(`Failed to fetch feedback stats: ${error.message}`);
      }

      const feedback = data || [];
      const totalFeedback = feedback.length;
      
      // Calculate average rating
      const totalRating = feedback.reduce((sum, item) => sum + item.rating, 0);
      const averageRating = totalFeedback > 0 ? totalRating / totalFeedback : 0;

      // Count by type
      const typeCounts: { [key: string]: number } = {};
      feedback.forEach(item => {
        typeCounts[item.type] = (typeCounts[item.type] || 0) + 1;
      });

      // Get recent feedback (last 7 days)
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const recentFeedback = feedback.filter(
        item => new Date(item.created_at) >= sevenDaysAgo
      ).length;

      return {
        totalFeedback,
        averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
        typeCounts,
        recentFeedback,
      };
    } catch (error) {
      console.error('Error fetching feedback stats:', error);
      return {
        totalFeedback: 0,
        averageRating: 0,
        typeCounts: {},
        recentFeedback: 0,
      };
    }
  }
}

export const supabaseFeedbackService = new SupabaseFeedbackService();