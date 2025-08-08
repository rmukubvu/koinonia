import { useState } from 'react';
import { FeedbackData } from '../components/common/FeedbackModal';
import { supabaseFeedbackService } from '../services/supabaseFeedbackService';
import { notificationService } from '../services/notificationService';
import { errorService } from '../services/errorService';

export const useFeedback = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showFeedbackModal = () => {
    setIsModalVisible(true);
  };

  const hideFeedbackModal = () => {
    setIsModalVisible(false);
  };

  const submitFeedback = async (feedback: FeedbackData): Promise<void> => {
    setIsSubmitting(true);
    
    try {
      await supabaseFeedbackService.submitFeedback(feedback);
      
      // Log successful feedback submission
      errorService.logError('Feedback submitted successfully', {
        type: 'feedback_success',
        feedbackType: feedback.type,
        rating: feedback.rating,
      });
      
    } catch (error) {
      errorService.logError(error as Error, {
        type: 'feedback_error',
        feedbackType: feedback.type,
      });
      
      notificationService.showError(
        'Failed to submit feedback. Please try again.',
        'Submission Failed'
      );
      
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFeedbackHistory = async () => {
    try {
      return await supabaseFeedbackService.getFeedbackHistory();
    } catch (error) {
      errorService.logError(error as Error, {
        type: 'feedback_history_error',
      });
      return [];
    }
  };

  // Quick feedback methods
  const reportBug = (message: string, context?: Record<string, any>) => {
    return supabaseFeedbackService.reportBug(message, context);
  };

  const requestFeature = (message: string, context?: Record<string, any>) => {
    return supabaseFeedbackService.requestFeature(message, context);
  };

  const sendGeneralFeedback = (message: string, rating: number, context?: Record<string, any>) => {
    return supabaseFeedbackService.sendGeneralFeedback(message, rating, context);
  };

  return {
    // Modal state
    isModalVisible,
    showFeedbackModal,
    hideFeedbackModal,
    
    // Submission state
    isSubmitting,
    
    // Methods
    submitFeedback,
    getFeedbackHistory,
    
    // Quick methods
    reportBug,
    requestFeature,
    sendGeneralFeedback,
  };
};