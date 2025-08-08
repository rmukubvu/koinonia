import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useRegisterForEventMutation } from '@/store/api/eventsApi';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { PhoneInput } from '@/components/common/PhoneInput';
import { 
  Event, 
  EventRegistrationRequest,
  formatEventDate 
} from '@/utils/eventModels';
import { validateEmail, validatePhone } from '@/utils/validation';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

type RootStackParamList = {
  EventRegistration: { event: Event };
  EventRegistrationConfirmation: { 
    event: Event; 
    registrationId: string;
    ticketNumber: string;
  };
};

type EventRegistrationScreenRouteProp = RouteProp<RootStackParamList, 'EventRegistration'>;
type EventRegistrationScreenNavigationProp = StackNavigationProp<RootStackParamList, 'EventRegistration'>;

interface EventRegistrationScreenProps {
  route: EventRegistrationScreenRouteProp;
  navigation: EventRegistrationScreenNavigationProp;
}

interface FormData {
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  dietaryRequirements: string;
  specialNeeds: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
}

interface FormErrors {
  attendeeName?: string;
  attendeeEmail?: string;
  attendeePhone?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

export const EventRegistrationScreen: React.FC<EventRegistrationScreenProps> = ({ 
  route, 
  navigation 
}) => {
  const { event } = route.params;
  const [registerForEvent, { isLoading }] = useRegisterForEventMutation();

  const [formData, setFormData] = useState<FormData>({
    attendeeName: '',
    attendeeEmail: '',
    attendeePhone: '',
    dietaryRequirements: '',
    specialNeeds: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const updateFormData = useCallback((field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  }, [errors]);

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    // Required fields
    if (!formData.attendeeName.trim()) {
      newErrors.attendeeName = 'Full name is required';
    }

    if (!formData.attendeeEmail.trim()) {
      newErrors.attendeeEmail = 'Email is required';
    } else if (!validateEmail(formData.attendeeEmail)) {
      newErrors.attendeeEmail = 'Please enter a valid email address';
    }

    if (!formData.attendeePhone.trim()) {
      newErrors.attendeePhone = 'Phone number is required';
    } else if (!validatePhone(formData.attendeePhone)) {
      newErrors.attendeePhone = 'Please enter a valid phone number';
    }

    // Emergency contact validation (if provided)
    if (formData.emergencyContactName.trim() && !formData.emergencyContactPhone.trim()) {
      newErrors.emergencyContactPhone = 'Emergency contact phone is required when name is provided';
    }

    if (formData.emergencyContactPhone.trim() && !formData.emergencyContactName.trim()) {
      newErrors.emergencyContactName = 'Emergency contact name is required when phone is provided';
    }

    if (formData.emergencyContactPhone.trim() && !validatePhone(formData.emergencyContactPhone)) {
      newErrors.emergencyContactPhone = 'Please enter a valid emergency contact phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const registrationData: EventRegistrationRequest = {
        eventId: event.id,
        attendeeName: formData.attendeeName.trim(),
        attendeeEmail: formData.attendeeEmail.trim().toLowerCase(),
        attendeePhone: formData.attendeePhone.trim(),
        additionalInfo: {
          dietaryRequirements: formData.dietaryRequirements.trim() || undefined,
          specialNeeds: formData.specialNeeds.trim() || undefined,
          emergencyContact: formData.emergencyContactName.trim() && formData.emergencyContactPhone.trim() 
            ? {
                name: formData.emergencyContactName.trim(),
                phone: formData.emergencyContactPhone.trim(),
              }
            : undefined,
        },
      };

      const result = await registerForEvent(registrationData).unwrap();

      // Navigate to confirmation screen
      navigation.replace('EventRegistrationConfirmation', {
        event,
        registrationId: result.registration.id,
        ticketNumber: result.registration.ticketNumber,
      });

    } catch (error: any) {
      Alert.alert(
        'Registration Failed',
        error?.data?.message || 'Unable to register for this event. Please try again.',
        [{ text: 'OK' }]
      );
    }
  }, [event, formData, navigation, registerForEvent, validateForm]);

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="Event Registration" />
      
      <KeyboardAvoidingView 
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Event Summary */}
          <View style={styles.eventSummary}>
            <Text style={styles.eventTitle}>{event.title}</Text>
            <Text style={styles.eventDate}>
              {formatEventDate(event.startDate, event.endDate)}
            </Text>
            <Text style={styles.eventLocation}>{event.location.name}</Text>
            {event.isFree && (
              <View style={styles.freeBadge}>
                <Text style={styles.freeText}>FREE EVENT</Text>
              </View>
            )}
          </View>

          {/* Registration Form */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Attendee Information</Text>
            
            <Input
              label="Full Name *"
              value={formData.attendeeName}
              onChangeText={(value) => updateFormData('attendeeName', value)}
              placeholder="Enter your full name"
              error={errors.attendeeName}
              autoCapitalize="words"
              autoComplete="name"
            />

            <Input
              label="Email Address *"
              value={formData.attendeeEmail}
              onChangeText={(value) => updateFormData('attendeeEmail', value)}
              placeholder="Enter your email address"
              error={errors.attendeeEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />

            <PhoneInput
              label="Phone Number *"
              value={formData.attendeePhone}
              onChangeText={(value) => updateFormData('attendeePhone', value)}
              error={errors.attendeePhone}
            />
          </View>

          {/* Additional Information */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Additional Information</Text>
            
            <Input
              label="Dietary Requirements"
              value={formData.dietaryRequirements}
              onChangeText={(value) => updateFormData('dietaryRequirements', value)}
              placeholder="Any dietary restrictions or allergies"
              multiline
              numberOfLines={3}
            />

            <Input
              label="Special Needs"
              value={formData.specialNeeds}
              onChangeText={(value) => updateFormData('specialNeeds', value)}
              placeholder="Accessibility requirements or other special needs"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Emergency Contact */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Emergency Contact (Optional)</Text>
            
            <Input
              label="Emergency Contact Name"
              value={formData.emergencyContactName}
              onChangeText={(value) => updateFormData('emergencyContactName', value)}
              placeholder="Name of emergency contact"
              error={errors.emergencyContactName}
              autoCapitalize="words"
            />

            <PhoneInput
              label="Emergency Contact Phone"
              value={formData.emergencyContactPhone}
              onChangeText={(value) => updateFormData('emergencyContactPhone', value)}
              error={errors.emergencyContactPhone}
            />
          </View>

          {/* Terms and Conditions */}
          <View style={styles.termsSection}>
            <Text style={styles.termsText}>
              By registering for this event, you agree to our terms and conditions. 
              You will receive a confirmation email with your digital ticket.
            </Text>
          </View>
        </ScrollView>

        {/* Submit Button */}
        <View style={styles.footer}>
          <Button
            title="Complete Registration"
            variant="primary"
            onPress={handleSubmit}
            loading={isLoading}
            style={styles.submitButton}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  eventSummary: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  eventTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  eventDate: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  eventLocation: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  freeBadge: {
    backgroundColor: COLORS.success + '20',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  freeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.success,
    fontWeight: '600',
  },
  formSection: {
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  termsSection: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    marginTop: SPACING.md,
  },
  termsText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    lineHeight: 20,
    textAlign: 'center',
  },
  footer: {
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  submitButton: {
    width: '100%',
  },
});
