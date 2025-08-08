export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  phoneNumber?: string;
  city?: string;
  country?: string;
  registrationDate: Date;
  isFirstTime: boolean;
  preferences: UserPreferences;
}

export interface UserPreferences {
  notifications: {
    events: boolean;
    prayers: boolean;
    donations: boolean;
    general: boolean;
  };
  theme: 'light' | 'dark' | 'auto';
  language: string;
}

export interface UserRegistrationData {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  phoneNumber: string;
  city: string;
  country: string;
}

export interface StoredUserData {
  user: User;
  lastLoginDate: Date;
  appVersion: string;
}

// Default user preferences
export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  notifications: {
    events: true,
    prayers: true,
    donations: true,
    general: true,
  },
  theme: 'auto',
  language: 'en',
};

// Helper function to create a new user from registration data
export const createUserFromRegistration = (
  registrationData: UserRegistrationData
): User => {
  return {
    id: generateUserId(),
    name: registrationData.name,
    email: registrationData.email,
    phone: registrationData.phone,
    phoneNumber: registrationData.phoneNumber,
    city: registrationData.city,
    country: registrationData.country,
    registrationDate: new Date(),
    isFirstTime: true,
    preferences: DEFAULT_USER_PREFERENCES,
  };
};

// Generate a unique user ID
const generateUserId = (): string => {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 15);
  return `user_${timestamp}_${randomStr}`;
};

// Type guards for validation
export const isValidUser = (obj: any): obj is User => {
  return (
    obj &&
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.email === 'string' &&
    obj.registrationDate instanceof Date &&
    typeof obj.isFirstTime === 'boolean' &&
    obj.preferences &&
    typeof obj.preferences === 'object'
  );
};

export const isValidStoredUserData = (obj: any): obj is StoredUserData => {
  return (
    obj &&
    isValidUser(obj.user) &&
    obj.lastLoginDate instanceof Date &&
    typeof obj.appVersion === 'string'
  );
};