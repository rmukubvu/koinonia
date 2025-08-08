import { isValidPhoneNumber } from 'react-phone-number-input';

export interface ValidationError {
  field: string;
  message: string;
}

export interface RegistrationFormData {
  name: string;
  email: string;
  phoneNumber: string;
  city: string;
  country: string;
}

export const validateRegistrationForm = (data: RegistrationFormData): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Name validation
  if (!data.name.trim()) {
    errors.push({ field: 'name', message: 'Name is required' });
  } else if (data.name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Name must be at least 2 characters long' });
  }

  // Email validation
  if (!data.email.trim()) {
    errors.push({ field: 'email', message: 'Email is required' });
  } else if (!validateEmail(data.email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address' });
  }

  // Phone number validation
  if (!data.phoneNumber) {
    errors.push({ field: 'phoneNumber', message: 'Phone number is required' });
  } else if (!isValidPhoneNumber(data.phoneNumber)) {
    errors.push({ field: 'phoneNumber', message: 'Please enter a valid phone number' });
  }

  // City validation
  if (!data.city.trim()) {
    errors.push({ field: 'city', message: 'City is required' });
  }

  // Country validation
  if (!data.country.trim()) {
    errors.push({ field: 'country', message: 'Country is required' });
  }

  return errors;
};

export const getFieldError = (errors: ValidationError[], fieldName: string): string | undefined => {
  const error = errors.find(err => err.field === fieldName);
  return error?.message;
};

// Email validation
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

// Phone validation using react-phone-number-input
export const validatePhone = (phone: string): boolean => {
  if (!phone.trim()) return false;
  return isValidPhoneNumber(phone);
};
