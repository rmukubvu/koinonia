import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
  Clipboard,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenWrapper } from '@/components/common/ScreenWrapper';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { PrayerResponse } from '@/utils/prayerModels';
import { prayerService } from '@/services/prayerService';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

type PrayerResponseScreenRouteProp = RouteProp<{
  PrayerResponse: {
    prayerResponse: PrayerResponse;
  };
}, 'PrayerResponse'>;

export const PrayerResponseScreen: React.FC = () => {
  const route = useRoute<PrayerResponseScreenRouteProp>();
  const navigation = useNavigation();
  const { prayerResponse } = route.params;

  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    checkIfSaved();
  }, []);

  const checkIfSaved = async () => {
    try {
      const prayerHistory = await prayerService.getPrayerHistory();
      const isAlreadySaved = prayerHistory.some(prayer => prayer.prayerResponse.id === prayerResponse.id);
      setIsSaved(isAlreadySaved);
    } catch (error) {
      console.error('Error checking if prayer is saved:', error);
    }
  };

  const handleSavePrayer = async () => {
    setIsLoading(true);
    try {
      if (isSaved) {
        // Find the prayer history item and delete it
        const prayerHistory = await prayerService.getPrayerHistory();
        const prayerHistoryItem = prayerHistory.find(prayer => prayer.prayerResponse.id === prayerResponse.id);
        if (prayerHistoryItem) {
          await prayerService.deletePrayer(prayerHistoryItem.id);
        }
        setIsSaved(false);
        Alert.alert('Prayer Removed', 'This prayer has been removed from your saved prayers.');
      } else {
        await prayerService.savePrayerToHistory(prayerResponse.prayerRequest, prayerResponse);
        setIsSaved(true);
        Alert.alert('Prayer Saved', 'This prayer has been saved to your prayer history.');
      }
    } catch (error) {
      console.error('Error saving/removing prayer:', error);
      Alert.alert('Error', 'Unable to save prayer. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSharePrayer = async () => {
    try {
      const shareContent = formatPrayerForSharing(prayerResponse);
      await Share.share({
        message: shareContent,
        title: 'Prayer from Koinonia Global',
      });
    } catch (error) {
      console.error('Error sharing prayer:', error);
      Alert.alert('Error', 'Unable to share prayer. Please try again.');
    }
  };

  const handleCopyPrayer = async () => {
    try {
      const shareContent = formatPrayerForSharing(prayerResponse);
      await Clipboard.setString(shareContent);
      Alert.alert('Copied', 'Prayer has been copied to your clipboard.');
    } catch (error) {
      console.error('Error copying prayer:', error);
      Alert.alert('Error', 'Unable to copy prayer. Please try again.');
    }
  };

  const formatPrayerForSharing = (prayer: PrayerResponse): string => {
    let content = `🙏 Prayer from Koinonia Global\n\n`;
    content += `${prayer.generatedPrayer}\n\n`;
    
    if (prayer.scriptureReferences && prayer.scriptureReferences.length > 0) {
      content += `📜 Scripture References:\n`;
      prayer.scriptureReferences.forEach(scripture => {
        content += `• ${scripture.book} ${scripture.chapter}:${scripture.verse}: "${scripture.text}"\n`;
      });
      content += `\n`;
    }
    
    if (prayer.encouragement) {
      content += `💝 Encouragement:\n${prayer.encouragement}\n\n`;
    }
    
    content += `Shared from Koinonia Global App`;
    return content;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getCategoryColor = (category: string): string => {
    const categoryColors: { [key: string]: string } = {
      'healing': '#4CAF50',
      'guidance': '#2196F3',
      'thanksgiving': '#FF9800',
      'family': '#E91E63',
      'financial': '#9C27B0',
      'spiritual': '#673AB7',
    };
    return categoryColors[category.toLowerCase()] || COLORS.primary;
  };

  return (
    <ScreenWrapper>
      <ScreenHeader title="Your Prayer" />
      
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Prayer Header */}
        <View style={styles.headerSection}>
          <View style={[
            styles.categoryBadge,
            { backgroundColor: getCategoryColor(prayerResponse.prayerRequest.category) + '20' }
          ]}>
            <Text style={[
              styles.categoryText,
              { color: getCategoryColor(prayerResponse.prayerRequest.category) }
            ]}>
              {prayerResponse.prayerRequest.category.charAt(0).toUpperCase() + prayerResponse.prayerRequest.category.slice(1)} Prayer
            </Text>
          </View>
          
          <Text style={styles.dateText}>
            {formatDate(prayerResponse.timestamp)}
          </Text>
        </View>

        {/* Main Prayer Text */}
        <View style={styles.prayerSection}>
          <View style={styles.prayerHeader}>
            <Text style={styles.prayerIcon}>🙏</Text>
            <Text style={styles.prayerTitle}>Your Personal Prayer</Text>
          </View>
          
          <View style={styles.prayerTextContainer}>
            <Text style={styles.prayerText}>{prayerResponse.generatedPrayer}</Text>
          </View>
        </View>

        {/* Scripture References */}
        {prayerResponse.scriptureReferences && prayerResponse.scriptureReferences.length > 0 && (
          <View style={styles.scriptureSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>📜</Text>
              <Text style={styles.sectionTitle}>Scripture References</Text>
            </View>
            
            {prayerResponse.scriptureReferences.map((scripture, index) => (
              <View key={index} style={styles.scriptureCard}>
                <Text style={styles.scriptureReference}>{scripture.book} {scripture.chapter}:{scripture.verse}</Text>
                <Text style={styles.scriptureText}>"{scripture.text}"</Text>
              </View>
            ))}
          </View>
        )}

        {/* Encouragement */}
        {prayerResponse.encouragement && (
          <View style={styles.encouragementSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>💝</Text>
              <Text style={styles.sectionTitle}>Words of Encouragement</Text>
            </View>
            
            <View style={styles.encouragementCard}>
              <Text style={styles.encouragementText}>{prayerResponse.encouragement}</Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <View style={styles.primaryActions}>
            <Button
              title={isSaved ? "Remove from Saved" : "Save Prayer"}
              onPress={handleSavePrayer}
              disabled={isLoading}
              style={isSaved ? styles.savedButton : styles.saveButton}
            />
            
            {isLoading && (
              <View style={styles.loadingOverlay}>
                <LoadingSpinner size="small" color={COLORS.white} />
              </View>
            )}
          </View>

          <View style={styles.secondaryActions}>
            <TouchableOpacity style={styles.secondaryButton} onPress={handleSharePrayer}>
              <Text style={styles.secondaryButtonIcon}>📤</Text>
              <Text style={styles.secondaryButtonText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryButton} onPress={handleCopyPrayer}>
              <Text style={styles.secondaryButtonIcon}>📋</Text>
              <Text style={styles.secondaryButtonText}>Copy</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer Message */}
        <View style={styles.footerSection}>
          <Text style={styles.footerText}>
            "And this is the confidence that we have toward him, that if we ask anything according to his will he hears us."
          </Text>
          <Text style={styles.footerReference}>- 1 John 5:14</Text>
        </View>

        {/* Navigation Actions */}
        <View style={styles.navigationSection}>
          <Button
            title="Submit Another Prayer"
            onPress={() => navigation.goBack()}
            style={styles.navigationButton}
          />
          
          <TouchableOpacity
            style={styles.historyButton}
            onPress={() => {
              // TODO: Navigate to prayer history
              console.log('Navigate to prayer history');
            }}
          >
            <Text style={styles.historyButtonText}>View Prayer History →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  headerSection: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  categoryBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 20,
    marginBottom: SPACING.sm,
  },
  categoryText: {
    ...TYPOGRAPHY.subtitle,
    fontWeight: '600',
  },
  dateText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  prayerSection: {
    marginBottom: SPACING.xl,
  },
  prayerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  prayerIcon: {
    fontSize: 24,
    marginRight: SPACING.sm,
  },
  prayerTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    fontWeight: '600',
  },
  prayerTextContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  prayerText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    lineHeight: 26,
    fontStyle: 'italic',
  },
  scriptureSection: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionIcon: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    fontWeight: '600',
  },
  scriptureCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.secondary,
  },
  scriptureReference: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.secondary,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  scriptureText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  encouragementSection: {
    marginBottom: SPACING.xl,
  },
  encouragementCard: {
    backgroundColor: COLORS.accent + '10',
    borderRadius: 12,
    padding: SPACING.lg,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
  },
  encouragementText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    lineHeight: 24,
  },
  actionsSection: {
    marginBottom: SPACING.xl,
  },
  primaryActions: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  actionButton: {
    marginHorizontal: 0,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
  },
  savedButton: {
    backgroundColor: COLORS.success,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 8,
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  secondaryButton: {
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    minWidth: 80,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  secondaryButtonIcon: {
    fontSize: 20,
    marginBottom: SPACING.xs,
  },
  secondaryButtonText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.text,
    fontWeight: '500',
  },
  footerSection: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    alignItems: 'center',
  },
  footerText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 22,
    marginBottom: SPACING.sm,
  },
  footerReference: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  navigationSection: {
    marginBottom: SPACING.xxl,
  },
  navigationButton: {
    backgroundColor: COLORS.primary,
    marginHorizontal: 0,
    marginBottom: SPACING.md,
  },
  historyButton: {
    alignItems: 'center',
    padding: SPACING.md,
  },
  historyButtonText: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.primary,
    fontWeight: '600',
  },
});
