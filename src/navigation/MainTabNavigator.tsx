import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform } from 'react-native';
import { MainTabParamList } from './types';
import { VideosScreen } from '@/screens/videos';
import { EventsScreen } from '@/screens/events';
import { GivingScreen } from '@/screens/giving';
import { PrayerScreen } from '@/screens/prayer';
import { ProfileScreen } from '@/screens/profile';
import { COLORS, SPACING } from '@/utils/constants';

const Tab = createBottomTabNavigator<MainTabParamList>();

// Tab bar icons (using text for now, can be replaced with actual icons later)
const getTabBarIcon = (routeName: keyof MainTabParamList, focused: boolean) => {
  const iconMap = {
    Videos: focused ? '📺' : '📺',
    Events: focused ? '📅' : '📅',
    Giving: focused ? '💝' : '💝',
    Prayer: focused ? '🙏' : '🙏',
    Profile: focused ? '👤' : '👤',
  };
  
  return iconMap[routeName];
};

export const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => getTabBarIcon(route.name, focused),
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          paddingTop: SPACING.xs,
          paddingBottom: Platform.OS === 'ios' ? SPACING.lg : SPACING.sm,
          height: Platform.OS === 'ios' ? 88 : 64,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: SPACING.xs,
        },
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
        // Animation configuration
        tabBarHideOnKeyboard: true,
        animation: 'shift',
      })}
    >
      <Tab.Screen
        name="Videos"
        component={VideosScreen}
        options={{
          title: 'Videos',
          headerTitle: 'Koinonia Videos',
        }}
      />
      <Tab.Screen
        name="Events"
        component={EventsScreen}
        options={{
          title: 'Events',
          headerTitle: 'Church Events',
        }}
      />
      <Tab.Screen
        name="Giving"
        component={GivingScreen}
        options={{
          title: 'Giving',
          headerTitle: 'Give & Support',
        }}
      />
      <Tab.Screen
        name="Prayer"
        component={PrayerScreen}
        options={{
          title: 'Prayer',
          headerTitle: 'Prayer Requests',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          headerTitle: 'My Profile',
        }}
      />
    </Tab.Navigator>
  );
};