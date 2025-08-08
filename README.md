# Koinonia Global Mobile App

A React Native mobile application built with Expo for Koinonia Global church, featuring video content, events, donations, and prayer requests.

## Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── common/          # Common components (Button, Input, etc.)
│   └── index.ts         # Component exports
├── screens/             # Screen components
│   ├── auth/           # Registration screens
│   ├── videos/         # Video browsing and search
│   ├── events/         # Event listing and ticketing
│   ├── giving/         # Donation screens
│   ├── prayer/         # Prayer request and AI response
│   └── profile/        # User profile and settings
├── services/           # API services and integrations
│   ├── api.ts          # Base API client
│   └── storage.ts      # AsyncStorage utilities
├── store/              # Redux store and slices
│   └── index.ts        # Store configuration
├── utils/              # Helper functions and constants
│   ├── constants.ts    # App constants and theme
│   └── types.ts        # TypeScript type definitions
└── navigation/         # Navigation configuration
    └── types.ts        # Navigation type definitions
```

## Technology Stack

- **Framework**: React Native with Expo SDK 53+
- **Navigation**: React Navigation 6 with bottom tab navigation
- **State Management**: Redux Toolkit with RTK Query for API calls
- **UI Components**: React Native Elements + custom styled components
- **Phone Input**: react-phone-number-input/react-native
- **Local Storage**: AsyncStorage for user data and offline caching
- **TypeScript**: Full TypeScript support with strict mode

## Key Dependencies

- `expo`: ~53.0.20
- `react-navigation`: Navigation system
- `@reduxjs/toolkit`: State management
- `react-native-elements`: UI components
- `@react-native-async-storage/async-storage`: Local storage

## Development Scripts

- `npm start`: Start Expo development server
- `npm run android`: Run on Android device/emulator
- `npm run ios`: Run on iOS device/simulator
- `npm run web`: Run on web browser
- `npm run lint`: Run ESLint
- `npm run lint:fix`: Fix ESLint issues
- `npm run type-check`: Run TypeScript type checking

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. Use Expo Go app to scan QR code or run on simulator:
   ```bash
   npm run ios    # for iOS
   npm run android # for Android
   ```

## Features (Planned)

- **User Registration**: First-time user onboarding with phone number validation
- **Video Browsing**: Categorized videos from Koinonia Global YouTube channel
- **Events Management**: Event listing and ticket purchasing
- **Giving Platform**: Donation system with Paystack/Stripe integration
- **Prayer System**: AI-generated prayers with scripture references
- **Instagram-like UI**: Modern, beautiful interface with smooth animations
- **Offline Support**: Cached content for offline browsing

## Configuration

The app uses TypeScript path mapping for clean imports:
- `@/*`: src/*
- `@/components/*`: src/components/*
- `@/screens/*`: src/screens/*
- `@/services/*`: src/services/*
- `@/store/*`: src/store/*
- `@/utils/*`: src/utils/*
- `@/navigation/*`: src/navigation/*

## Next Steps

This is the initial project setup. The next tasks will implement:
1. User registration and onboarding flow
2. Navigation setup with bottom tabs
3. Video browsing system
4. Events management
5. Payment integration
6. Prayer request system
7. UI/UX enhancements