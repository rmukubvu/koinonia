import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Input } from '@/components/common/Input';
import { PhoneInput } from '@/components/common/PhoneInput';
import { Picker } from '@/components/common/Picker';
import { Button } from '@/components/common/Button';
import { 
  validateRegistrationForm, 
  RegistrationFormData, 
  ValidationError,
  getFieldError 
} from '@/utils/validation';
import { UserRegistrationData } from '@/utils/userModels';
import { countries, getCitiesByCountry } from '@/utils/locationData';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

interface RegistrationScreenProps {
  onRegistrationComplete: (userData: UserRegistrationData) => void;
  onRegistrationError?: (error: string) => void;
}

export const RegistrationScreen: React.FC<RegistrationScreenProps> = ({
  onRegistrationComplete,
  onRegistrationError,
}) => {
  const [formData, setFormData] = useState<RegistrationFormData>({
    name: '',
    email: '',
    phoneNumber: '',
    city: '',
    country: '',
  });
  
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const countryOptions = countries.map(country => ({
    label: country.name,
    value: country.code,
  }));

  const cityOptions = formData.country 
    ? getCitiesByCountry(formData.country).map(city => ({
        label: city,
        value: city,
      }))
    : [];

  const handleInputChange = (field: keyof RegistrationFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      // Reset city when country changes
      ...(field === 'country' && { city: '' }),
    }));
    
    // Clear field error when user starts typing
    if (errors.length > 0) {
      setErrors(prev => prev.filter(error => error.field !== field));
    }
  };

  const handleSubmit = async () => {
    const validationErrors = validateRegistrationForm(formData);
    
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Convert form data to UserRegistrationData format
      const registrationData: UserRegistrationData = {
        name: formData.name.trim(),
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        city: formData.city,
        country: formData.country,
      };
      
      onRegistrationComplete(registrationData);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Something went wrong. Please try again.';
      
      if (onRegistrationError) {
        onRegistrationError(errorMessage);
      } else {
        Alert.alert(
          'Registration Error',
          errorMessage,
          [{ text: 'OK' }]
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Welcome to Koinonia Global</Text>
            <Text style={styles.subtitle}>
              Please provide your details to get started
            </Text>
          </View>

          <View style={styles.form}>
            <Input
              label="Full Name"
              value={formData.name}
              onChangeText={(value) => handleInputChange('name', value)}
              placeholder="Enter your full name"
              error={getFieldError(errors, 'name')}
              required
              autoCapitalize="words"
              autoComplete="name"
            />

            <Input
              label="Email Address"
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              placeholder="Enter your email address"
              error={getFieldError(errors, 'email')}
              required
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />

            <PhoneInput
              label="Phone Number"
              value={formData.phoneNumber}
              onChangeText={(value) => handleInputChange('phoneNumber', value)}
              error={getFieldError(errors, 'phoneNumber')}
              required
            />

            <Picker
              label="Country"
              value={formData.country}
              onValueChange={(value) => handleInputChange('country', value)}
              options={countryOptions}
              placeholder="Select your country"
              error={getFieldError(errors, 'country')}
              required
            />

            <Picker
              label="City"
              value={formData.city}
              onValueChange={(value) => handleInputChange('city', value)}
              options={cityOptions}
              placeholder={formData.country ? "Select your city" : "Select country first"}
              error={getFieldError(errors, 'city')}
              required
            />
          </View>

          <View style={styles.footer}>
            <Button
              title="Complete Registration"
              onPress={handleSubmit}
              loading={isSubmitting}
              disabled={isSubmitting}
            />
            
            <Text style={styles.disclaimer}>
              By registering, you agree to receive updates and notifications 
              from Koinonia Global church.
            </Text>
          </View>
        </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
  },
  header: {
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  form: {
    flex: 1,
    paddingVertical: SPACING.lg,
  },
  footer: {
    paddingVertical: SPACING.lg,
  },
  disclaimer: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.md,
    lineHeight: 18,
  },
});