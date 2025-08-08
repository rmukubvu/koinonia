import React from 'react';
import { NavigationContainer as RNNavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY } from '@/utils/constants';

const Tab = createBottomTabNavigator();

// Simple test screens
const TestScreen = ({ title }: { title: string }) => (
  <View style={styles.screen}>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.subtitle}>This is the {title} screen</Text>
  </View>
);

export const SimpleNavigationContainer: React.FC = () => {
  return (
    <RNNavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textSecondary,
        }}
      >
        <Tab.Screen 
          name="Videos" 
          component={() => <TestScreen title="Videos" />}
          options={{ title: 'Videos' }}
        />
        <Tab.Screen 
          name="Events" 
          component={() => <TestScreen title="Events" />}
          options={{ title: 'Events' }}
        />
        <Tab.Screen 
          name="Giving" 
          component={() => <TestScreen title="Giving" />}
          options={{ title: 'Giving' }}
        />
        <Tab.Screen 
          name="Prayer" 
          component={() => <TestScreen title="Prayer" />}
          options={{ title: 'Prayer' }}
        />
        <Tab.Screen 
          name="Profile" 
          component={() => <TestScreen title="Profile" />}
          options={{ title: 'Profile' }}
        />
      </Tab.Navigator>
      <StatusBar style="auto" />
    </RNNavigationContainer>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 20,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primary,
    marginBottom: 16,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});