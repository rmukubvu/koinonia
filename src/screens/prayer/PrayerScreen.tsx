import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { MainTabScreenProps } from '@/navigation/types';
import { Button } from '@/components/common/Button';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

type PrayerScreenProps = MainTabScreenProps<'Prayer'>;

export const PrayerScreen: React.FC<PrayerScreenProps> = () => {
  const navigation = useNavigation();

  const handleNewPrayerRequest = () => {
    (navigation as any).navigate('PrayerRequest');
  };

  const handleViewPrayerHistory = () => {
    // TODO: Navigate to prayer history screen
    console.log('Navigate to prayer history');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <Text style={styles.title}>Prayer</Text>
          <Text style={styles.subtitle}>
            Submit prayer requests and receive AI-generated scripture-based prayers
          </Text>
        </View>

        {/* Main Actions */}
        <View style={styles.actionsSection}>
          <TouchableOpacity style={styles.primaryCard} onPress={handleNewPrayerRequest}>
            <View style={styles.cardIcon}>
              <Text style={styles.cardIconText}>🙏</Text>
            </View>
            <Text style={styles.cardTitle}>New Prayer Request</Text>
            <Text style={styles.cardDescription}>
              Share your heart with God and receive a personalized prayer with scripture references
            </Text>
            <View style={styles.cardButton}>
              <Text style={styles.cardButtonText}>Start Praying →</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryCard} onPress={handleViewPrayerHistory}>
            <View style={styles.cardIcon}>
              <Text style={styles.cardIconText}>📖</Text>
            </View>
            <Text style={styles.cardTitle}>Prayer History</Text>
            <Text style={styles.cardDescription}>
              View your past prayers and favorite scripture references
            </Text>
            <View style={styles.cardButton}>
              <Text style={styles.cardButtonText}>View History →</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Features Section */}
        <View style={styles.featuresSection}>
          <Text style={styles.featuresTitle}>What You'll Receive</Text>
          
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>✨</Text>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Personalized Prayer</Text>
                <Text style={styles.featureDescription}>
                  AI-generated prayers tailored to your specific request and situation
                </Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📜</Text>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Scripture References</Text>
                <Text style={styles.featureDescription}>
                  Relevant Bible verses that speak to your prayer category and needs
                </Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>💝</Text>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Words of Encouragement</Text>
                <Text style={styles.featureDescription}>
                  Uplifting messages to strengthen your faith and provide comfort
                </Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🔒</Text>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Private & Secure</Text>
                <Text style={styles.featureDescription}>
                  Your prayers are handled with care and kept confidential
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Call to Action */}
        <View style={styles.ctaSection}>
          <Button
            title="Submit Your First Prayer Request"
            onPress={handleNewPrayerRequest}
            style={styles.ctaButton}
          />
        </View>

        {/* Inspirational Quote */}
        <View style={styles.quoteSection}>
          <Text style={styles.quote}>
            "Do not be anxious about anything, but in every situation, by prayer and petition, 
            with thanksgiving, present your requests to God."
          </Text>
          <Text style={styles.quoteReference}>- Philippians 4:6</Text>
        </View>
      </ScrollView>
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
  headerSection: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: SPACING.md,
  },
  actionsSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  primaryCard: {
    backgroundColor: COLORS.primary + '10',
    borderRadius: 16,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary + '20',
  },
  secondaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardIcon: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  cardIconText: {
    fontSize: 32,
  },
  cardTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  cardDescription: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  cardButton: {
    alignItems: 'center',
  },
  cardButtonText: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.primary,
    fontWeight: '600',
  },
  featuresSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  featuresTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  featuresList: {
    gap: SPACING.lg,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  featureIcon: {
    fontSize: 24,
    marginRight: SPACING.md,
    marginTop: SPACING.xs,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.text,
    marginBottom: SPACING.xs,
    fontWeight: '600',
  },
  featureDescription: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  ctaSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  ctaButton: {
    backgroundColor: COLORS.primary,
  },
  quoteSection: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    borderRadius: 12,
    marginBottom: SPACING.xxl,
  },
  quote: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 24,
    marginBottom: SPACING.sm,
  },
  quoteReference: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontWeight: '600',
  },
});
