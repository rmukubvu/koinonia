import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { Alert } from 'react-native';
import { RootStackParamList } from './types';
import { screenAnimations } from './animations';
import { RegistrationScreen } from '@/screens/auth';
import { VideoPlayerScreen } from '@/screens/videos';
import { 
  EventDetailsScreen, 
  EventRegistrationScreen, 
  EventRegistrationConfirmationScreen 
} from '@/screens/events';
import { DonationScreen } from '@/screens/giving';
import { PrayerResponseScreen } from '@/screens/prayer';
import { MainTabNavigator } from './MainTabNavigator';
import { AppInitializer } from '@/components/AppInitializer';
import { useUser } from '@/hooks/useUser';
import { UserRegistrationData } from '@/utils/userModels';
import { COLORS } from '@/utils/constants';

const Stack = createStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const { user, isFirstTime, registerUser, completeOnboarding } = useUser();

  const handleRegistrationComplete = async (registrationData: UserRegistrationData) => {
    try {
      await registerUser(registrationData);
      await completeOnboarding();
      
      Alert.alert(
        'Welcome to Koinonia Global!',
        `Hello ${registrationData.name}! Your registration is complete. You can now access all features of the app.`,
        [{ text: 'Get Started' }]
      );
    } catch (error) {
      console.error('Registration failed:', error);
      // Error handling is managed by the useUser hook
    }
  };

  return (
    <AppInitializer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.surface,
            borderBottomColor: COLORS.border,
            borderBottomWidth: 1,
          },
          headerTitleStyle: {
            fontSize: 18,
            fontWeight: 'bold',
            color: COLORS.textPrimary,
          },
          headerTintColor: COLORS.primary,
          cardStyle: {
            backgroundColor: COLORS.background,
          },
          // Animation configuration
          cardStyleInterpolator: ({ current, layouts }) => {
            return {
              cardStyle: {
                transform: [
                  {
                    translateX: current.progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [layouts.screen.width, 0],
                    }),
                  },
                ],
              },
            };
          },
        }}
      >
        {isFirstTime || !user ? (
          <Stack.Screen
            name="Registration"
            options={{
              title: 'Welcome',
              headerShown: false, // Registration screen has its own header
            }}
          >
            {() => (
              <RegistrationScreen
                onRegistrationComplete={handleRegistrationComplete}
              />
            )}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen
              name="MainTabs"
              component={MainTabNavigator}
              options={{
                headerShown: false, // Tab navigator has its own headers
              }}
            />
            <Stack.Screen
              name="VideoPlayer"
              component={VideoPlayerScreen}
              options={{
                headerShown: false, // Video player has its own controls
                presentation: 'modal', // Present as modal for better UX
                ...screenAnimations.modal,
              }}
            />
            <Stack.Screen
              name="EventDetails"
              component={EventDetailsScreen}
              options={{
                headerShown: false, // Event details has its own header
                ...screenAnimations.detail,
              }}
            />
            <Stack.Screen
              name="EventRegistration"
              component={EventRegistrationScreen}
              options={{
                headerShown: false, // Event registration has its own header
                ...screenAnimations.default,
              }}
            />
            <Stack.Screen
              name="EventRegistrationConfirmation"
              component={EventRegistrationConfirmationScreen}
              options={{
                headerShown: false, // Confirmation screen has its own header
                ...screenAnimations.special,
              }}
            />
            <Stack.Screen
              name="DonationScreen"
              component={DonationScreen}
              options={{
                headerShown: false, // Donation screen has its own header
                ...screenAnimations.modal,
              }}
            />
            <Stack.Screen
              name="PrayerResponse"
              component={PrayerResponseScreen}
              options={{
                headerShown: false, // Prayer response screen has its own header
                ...screenAnimations.special,
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </AppInitializer>
  );
};
