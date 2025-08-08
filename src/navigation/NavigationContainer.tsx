import React from 'react';
import { NavigationContainer as RNNavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { RootNavigator } from './RootNavigator';
import { COLORS } from '@/utils/constants';

// Navigation theme configuration
const navigationTheme = {
  dark: false,
  colors: {
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.surface,
    text: COLORS.textPrimary,
    border: COLORS.border,
    notification: COLORS.accent,
  },
  fonts: {
    regular: {
      fontFamily: 'System',
      fontWeight: 'normal' as const,
    },
    medium: {
      fontFamily: 'System',
      fontWeight: '500' as const,
    },
    bold: {
      fontFamily: 'System',
      fontWeight: 'bold' as const,
    },
    heavy: {
      fontFamily: 'System',
      fontWeight: '800' as const,
    },
  },
};

export const NavigationContainer: React.FC = () => {
  return (
    <RNNavigationContainer theme={navigationTheme}>
      <RootNavigator />
      <StatusBar style="auto" />
    </RNNavigationContainer>
  );
};