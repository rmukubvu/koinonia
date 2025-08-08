import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainTabScreenProps } from '@/navigation/types';
import { useUser } from '@/hooks/useUser';
import { UserDebugInfo } from '@/components/UserDebugInfo';
import { FeedbackModal } from '@/components/common/FeedbackModal';

import { useFeedback } from '@/hooks/useFeedback';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

type ProfileScreenProps = MainTabScreenProps<'Profile'>;

export const ProfileScreen: React.FC<ProfileScreenProps> = () => {
  const { user } = useUser();
  const { 
    isModalVisible, 
    showFeedbackModal, 
    hideFeedbackModal, 
    submitFeedback 
  } = useFeedback();

  const menuItems = [
    {
      title: 'Notification Settings',
      description: 'Manage your notification preferences',
      icon: '🔔',
      onPress: () => {
        // TODO: Navigate to notification settings screen
        console.log('Navigate to notification settings');
      },
    },
    {
      title: 'Send Feedback',
      description: 'Help us improve the app',
      icon: '💬',
      onPress: showFeedbackModal,
    },
    {
      title: 'Report a Bug',
      description: 'Found something that isn\'t working?',
      icon: '🐛',
      onPress: () => {
        // TODO: Open feedback modal with bug report pre-selected
        showFeedbackModal();
      },
    },
    {
      title: 'Rate the App',
      description: 'Share your experience with others',
      icon: '⭐',
      onPress: () => {
        // TODO: Open app store rating
        console.log('Open app store rating');
      },
    },
  ];

  const renderMenuItem = (item: typeof menuItems[0], index: number) => (
    <TouchableOpacity
      key={index}
      style={styles.menuItem}
      onPress={item.onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuIcon}>
        <Text style={styles.menuIconText}>{item.icon}</Text>
      </View>
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{item.title}</Text>
        <Text style={styles.menuDescription}>{item.description}</Text>
      </View>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.subtitle}>
          Welcome back, {user?.name || 'User'}!
        </Text>
        <Text style={styles.description}>
          Manage your account settings, preferences, and view your activity
        </Text>
        
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Settings & Support</Text>
          {menuItems.map(renderMenuItem)}
        </View>
        
        <UserDebugInfo />
      </ScrollView>

      <FeedbackModal
        visible={isModalVisible}
        onClose={hideFeedbackModal}
        onSubmit={submitFeedback}
        context={{ screen: 'profile', userId: user?.id }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  subtitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  description: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },
  menuSection: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  menuIconText: {
    fontSize: 20,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  menuDescription: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  menuArrow: {
    fontSize: 24,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
});