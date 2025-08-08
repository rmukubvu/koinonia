import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { PrayerCategory } from '@/services/aiService';
import { 
  PRAYER_CATEGORIES, 
  validatePrayerRequestInput, 
  createPrayerRequest,
  getPrayerCategoryInfo 
} from '@/utils/prayerModels';
import { prayerService } from '@/services/prayerService';
import { useUser } from '@/hooks/useUser';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

const MAX_CHARACTERS = 1000;
const MIN_CHARACTERS = 10;

export const PrayerRequestScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useUser();
  
  // Form state
  const [selectedCategory, setSelectedCategory] = useState<PrayerCategory | null>(null);
  const [prayerText, setPrayerText] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  
  // Validation state
  const [errors, setErrors] = useState<string[]>([]);
  const [characterCount, setCharacterCount] = useState<number>(0);

  useEffect(() => {
    setCharacterCount(prayerText.length);
    
    // Clear errors when user starts typing
    if (errors.length > 0 && prayerText.length > 0) {
      setErrors([]);
    }
  }, [prayerText, errors.length]);

  const handleCategorySelect = (category: PrayerCategory) => {
    setSelectedCategory(category);
    setErrors([]);
  };

  const handleTextChange = (text: string) => {
    if (text.length <= MAX_CHARACTERS) {
      setPrayerText(text);
    }
  };

  const validateForm = (): boolean => {
    const validation = validatePrayerRequestInput(prayerText, selectedCategory);
    setErrors(validation.errors);
    return validation.isValid;
  };

  const handleSubmitPrayer = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Create prayer request
      const prayerRequest = createPrayerRequest(
        selectedCategory!,
        prayerText,
        isAnonymous,
        isAnonymous ? undefined : user?.name,
        user?.city && user?.country ? `${user.city}, ${user.country}` : undefined
      );

      // Submit to AI service
      const prayerResponse = await prayerService.submitPrayerRequest(prayerRequest);

      // Navigate to prayer response screen
      (navigation as any).navigate('PrayerResponse', {
        prayerResponse,
      });

      // Reset form
      setPrayerText('');
      setSelectedCategory(null);
      setIsAnonymous(false);
      setErrors([]);

    } catch (error) {
      console.error('Failed to submit prayer request:', error);
      Alert.alert(
        'Prayer Submission Failed',
        error instanceof Error ? error.message : 'Unable to submit your prayer request. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCharacterCountColor = (): string => {
    if (characterCount < MIN_CHARACTERS) {
      return COLORS.textSecondary;
    } else if (characterCount > MAX_CHARACTERS * 0.9) {
      return COLORS.error;
    } else {
      return COLORS.success;
    }
  };

  const canSubmit = (): boolean => {
    return (
      selectedCategory !== null &&
      prayerText.trim().length >= MIN_CHARACTERS &&
      prayerText.length <= MAX_CHARACTERS &&
      !isSubmitting
    );
  };

  return (
    <ScreenWrapper>
      <ScreenHeader 
        title="Prayer Request" 
      />
      
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Introduction */}
          <View style={styles.introSection}>
            <Text style={styles.introTitle}>Share Your Heart with God</Text>
            <Text style={styles.introText}>
              Submit your prayer request and receive a personalized prayer with scripture references and encouragement.
            </Text>
          </View>

          {/* Category Selection */}
          <View style={styles.categorySection}>
            <Text style={styles.sectionTitle}>Prayer Category</Text>
            <Text style={styles.sectionSubtitle}>Choose the category that best fits your request</Text>
            
            <View style={styles.categoriesGrid}>
              {PRAYER_CATEGORIES.map((categoryInfo) => {
                const isSelected = selectedCategory === categoryInfo.category;
                return (
                  <TouchableOpacity
                    key={categoryInfo.category}
                    style={[
                      styles.categoryCard,
                      isSelected && { 
                        backgroundColor: categoryInfo.color + '20',
                        borderColor: categoryInfo.color,
                        borderWidth: 2,
                      }
                    ]}
                    onPress={() => handleCategorySelect(categoryInfo.category)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.categoryIcon}>{categoryInfo.icon}</Text>
                    <Text style={[
                      styles.categoryName,
                      isSelected && { color: categoryInfo.color, fontWeight: '600' }
                    ]}>
                      {categoryInfo.displayName}
                    </Text>
                    <Text style={styles.categoryDescription}>
                      {categoryInfo.description}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Prayer Text Input */}
          <View style={styles.textSection}>
            <View style={styles.textHeader}>
              <Text style={styles.sectionTitle}>Your Prayer Request</Text>
              <Text style={[styles.characterCount, { color: getCharacterCountColor() }]}>
                {characterCount}/{MAX_CHARACTERS}
              </Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Share what's on your heart. Be as specific or general as you'd like.
            </Text>
            
            <TextInput
              style={styles.textInput}
              multiline
              numberOfLines={8}
              placeholder="Type your prayer request here..."
              placeholderTextColor={COLORS.textSecondary}
              value={prayerText}
              onChangeText={handleTextChange}
              textAlignVertical="top"
              maxLength={MAX_CHARACTERS}
            />
            
            {characterCount < MIN_CHARACTERS && (
              <Text style={styles.helperText}>
                Please write at least {MIN_CHARACTERS} characters for a meaningful prayer response.
              </Text>
            )}
          </View>

          {/* Anonymous Option */}
          <View style={styles.anonymousSection}>
            <TouchableOpacity
              style={styles.anonymousToggle}
              onPress={() => setIsAnonymous(!isAnonymous)}
              activeOpacity={0.7}
            >
              <View style={[
                styles.checkbox,
                isAnonymous && styles.checkboxChecked
              ]}>
                {isAnonymous && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <View style={styles.anonymousTextContainer}>
                <Text style={styles.anonymousTitle}>Submit Anonymously</Text>
                <Text style={styles.anonymousDescription}>
                  Your name won't be associated with this prayer request
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Error Messages */}
          {errors.length > 0 && (
            <View style={styles.errorSection}>
              {errors.map((error, index) => (
                <Text key={index} style={styles.errorText}>• {error}</Text>
              ))}
            </View>
          )}

          {/* Submit Button */}
          <View style={styles.submitSection}>
            <Button
              title={isSubmitting ? "Generating Prayer..." : "Submit Prayer Request"}
              onPress={handleSubmitPrayer}
              disabled={!canSubmit()}
              style={selectedCategory ? {
                ...styles.submitButton,
                backgroundColor: getPrayerCategoryInfo(selectedCategory).color
              } : styles.submitButton}
            />
            
            {isSubmitting && (
              <View style={styles.loadingContainer}>
                <LoadingSpinner size="small" color={COLORS.primary} />
                <Text style={styles.loadingText}>
                  Creating your personalized prayer...
                </Text>
              </View>
            )}
          </View>

          {/* Privacy Notice */}
          <View style={styles.privacySection}>
            <Text style={styles.privacyText}>
              🔒 Your prayer requests are handled with care and respect. 
              They are processed securely and not shared with others unless you choose to share them.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  introSection: {
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  introTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  introText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: SPACING.md,
  },
  categorySection: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: SPACING.xs,
    fontWeight: '600',
  },
  sectionSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  categoryName: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  categoryDescription: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },
  textSection: {
    marginBottom: SPACING.xl,
  },
  textHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  characterCount: {
    ...TYPOGRAPHY.caption,
    fontWeight: '500',
  },
  textInput: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    minHeight: 120,
    maxHeight: 200,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
  },
  helperText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontStyle: 'italic',
  },
  anonymousSection: {
    marginBottom: SPACING.xl,
  },
  anonymousToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkmark: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  anonymousTextContainer: {
    flex: 1,
  },
  anonymousTitle: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  anonymousDescription: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  errorSection: {
    backgroundColor: COLORS.error + '10',
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.error,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
    marginBottom: SPACING.xs,
  },
  submitSection: {
    marginBottom: SPACING.xl,
  },
  submitButton: {
    marginHorizontal: 0,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
  },
  loadingText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
    fontStyle: 'italic',
  },
  privacySection: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.xxl,
  },
  privacyText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
