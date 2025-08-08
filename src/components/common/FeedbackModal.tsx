import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { StyledButton } from '../styled/StyledButton';
import { StyledText } from '../styled/StyledText';
import { COLORS, SPACING } from '../../utils/constants';

export interface FeedbackData {
  type: 'bug' | 'feature' | 'general';
  rating: number;
  message: string;
  email?: string;
  context?: Record<string, any>;
}

interface FeedbackModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (feedback: FeedbackData) => Promise<void>;
  title?: string;
  context?: Record<string, any>;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  visible,
  onClose,
  onSubmit,
  title = 'Send Feedback',
  context,
}) => {
  const [feedbackType, setFeedbackType] = useState<'bug' | 'feature' | 'general'>('general');
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!message.trim()) {
      Alert.alert('Error', 'Please enter your feedback message.');
      return;
    }

    if (rating === 0) {
      Alert.alert('Error', 'Please provide a rating.');
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({
        type: feedbackType,
        rating,
        message: message.trim(),
        email: email.trim() || undefined,
        context,
      });

      // Reset form
      setFeedbackType('general');
      setRating(0);
      setMessage('');
      setEmail('');
      
      onClose();
      Alert.alert('Thank you!', 'Your feedback has been submitted successfully.');
    } catch (error) {
      Alert.alert('Error', 'Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = () => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => setRating(star)}
            style={styles.starButton}
          >
            <Text style={[
              styles.star,
              { color: star <= rating ? '#FFD700' : '#DDD' }
            ]}>
              ★
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderTypeSelector = () => {
    const types = [
      { key: 'general', label: 'General Feedback' },
      { key: 'bug', label: 'Report Bug' },
      { key: 'feature', label: 'Feature Request' },
    ] as const;

    return (
      <View style={styles.typeContainer}>
        {types.map((type) => (
          <TouchableOpacity
            key={type.key}
            style={[
              styles.typeButton,
              feedbackType === type.key && styles.typeButtonActive
            ]}
            onPress={() => setFeedbackType(type.key)}
          >
            <Text style={[
              styles.typeButtonText,
              feedbackType === type.key && styles.typeButtonTextActive
            ]}>
              {type.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <StyledText variant="h2" style={styles.title}>
            {title}
          </StyledText>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <StyledText variant="h3" style={styles.sectionTitle}>
              Feedback Type
            </StyledText>
            {renderTypeSelector()}
          </View>

          <View style={styles.section}>
            <StyledText variant="h3" style={styles.sectionTitle}>
              Rating
            </StyledText>
            <StyledText variant="body" style={styles.sectionDescription}>
              How would you rate your overall experience?
            </StyledText>
            {renderStars()}
          </View>

          <View style={styles.section}>
            <StyledText variant="h3" style={styles.sectionTitle}>
              Message *
            </StyledText>
            <TextInput
              style={styles.messageInput}
              placeholder={
                feedbackType === 'bug'
                  ? 'Please describe the bug you encountered...'
                  : feedbackType === 'feature'
                  ? 'Please describe the feature you would like to see...'
                  : 'Please share your feedback...'
              }
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.section}>
            <StyledText variant="h3" style={styles.sectionTitle}>
              Email (Optional)
            </StyledText>
            <StyledText variant="body" style={styles.sectionDescription}>
              Leave your email if you'd like us to follow up with you.
            </StyledText>
            <TextInput
              style={styles.emailInput}
              placeholder="your.email@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#999"
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <StyledButton
            title="Cancel"
            onPress={onClose}
            variant="outline"
            style={styles.cancelButton}
          />
          <StyledButton
            title={isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            onPress={handleSubmit}
            disabled={isSubmitting}
            style={styles.submitButton}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    color: COLORS.text,
  },
  closeButton: {
    padding: SPACING.sm,
  },
  closeButtonText: {
    fontSize: 20,
    color: COLORS.textSecondary,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    marginBottom: SPACING.sm,
    color: COLORS.text,
  },
  sectionDescription: {
    marginBottom: SPACING.md,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  typeButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  typeButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  typeButtonText: {
    color: COLORS.text,
    fontSize: 14,
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starButton: {
    padding: SPACING.xs,
  },
  star: {
    fontSize: 32,
  },
  messageInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
    minHeight: 120,
  },
  emailInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.surface,
  },
  footer: {
    flexDirection: 'row',
    padding: SPACING.lg,
    gap: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
});