import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Switch, Alert } from 'react-native';
import { StyledText } from '../styled/StyledText';
import { StyledCard } from '../styled/StyledCard';
import { StyledButton } from '../styled/StyledButton';
import { notificationService } from '../../services/notificationService';
import { storageService } from '../../services/storage';
import { COLORS, SPACING } from '../../utils/constants';

interface NotificationPreferences {
  pushNotifications: boolean;
  prayerReminders: boolean;
  eventNotifications: boolean;
  donationReceipts: boolean;
  generalUpdates: boolean;
}

interface NotificationSettingsProps {
  onPreferencesChange?: (preferences: NotificationPreferences) => void;
}

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  onPreferencesChange,
}) => {
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    pushNotifications: true,
    prayerReminders: true,
    eventNotifications: true,
    donationReceipts: true,
    generalUpdates: false,
  });
  
  const [permissionStatus, setPermissionStatus] = useState<string>('unknown');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadPreferences();
    checkPermissionStatus();
  }, []);

  const loadPreferences = async () => {
    try {
      const saved = await storageService.getItem<NotificationPreferences>('notification_preferences');
      if (saved) {
        setPreferences(saved);
      }
    } catch (error) {
      console.error('Error loading notification preferences:', error);
    }
  };

  const savePreferences = async (newPreferences: NotificationPreferences) => {
    try {
      await storageService.setItem('notification_preferences', newPreferences);
      setPreferences(newPreferences);
      onPreferencesChange?.(newPreferences);
    } catch (error) {
      console.error('Error saving notification preferences:', error);
      notificationService.showError('Failed to save notification preferences');
    }
  };

  const checkPermissionStatus = async () => {
    try {
      const settings = await notificationService.getNotificationSettings();
      setPermissionStatus(settings.status);
    } catch (error) {
      console.error('Error checking notification permissions:', error);
    }
  };

  const handleToggle = (key: keyof NotificationPreferences) => {
    const newPreferences = {
      ...preferences,
      [key]: !preferences[key],
    };
    
    // If turning off push notifications, turn off all others
    if (key === 'pushNotifications' && !newPreferences.pushNotifications) {
      Object.keys(newPreferences).forEach(k => {
        if (k !== 'pushNotifications') {
          newPreferences[k as keyof NotificationPreferences] = false;
        }
      });
    }
    
    // If turning on any specific notification, ensure push notifications is on
    if (key !== 'pushNotifications' && newPreferences[key]) {
      newPreferences.pushNotifications = true;
    }
    
    savePreferences(newPreferences);
  };

  const requestPermissions = async () => {
    setIsLoading(true);
    
    try {
      await notificationService.initialize();
      await checkPermissionStatus();
      
      const settings = await notificationService.getNotificationSettings();
      
      if (settings.status === 'granted') {
        notificationService.showSuccess('Notification permissions granted!');
      } else {
        Alert.alert(
          'Permissions Required',
          'Please enable notifications in your device settings to receive updates.',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Open Settings', 
              onPress: () => notificationService.openNotificationSettings() 
            },
          ]
        );
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
      notificationService.showError('Failed to request notification permissions');
    } finally {
      setIsLoading(false);
    }
  };

  const renderToggleItem = (
    key: keyof NotificationPreferences,
    title: string,
    description: string,
    disabled = false
  ) => (
    <View style={styles.toggleItem}>
      <View style={styles.toggleContent}>
        <StyledText variant="h3" style={styles.toggleTitle}>
          {title}
        </StyledText>
        <StyledText variant="body" style={styles.toggleDescription}>
          {description}
        </StyledText>
      </View>
      <Switch
        value={preferences[key]}
        onValueChange={() => handleToggle(key)}
        disabled={disabled || (key !== 'pushNotifications' && !preferences.pushNotifications)}
        trackColor={{ false: COLORS.border, true: COLORS.primary }}
        thumbColor={preferences[key] ? '#fff' : '#f4f3f4'}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <StyledCard style={styles.card}>
        <StyledText variant="h2" style={styles.title}>
          Notification Settings
        </StyledText>
        
        {permissionStatus !== 'granted' && (
          <View style={styles.permissionBanner}>
            <StyledText variant="body" style={styles.permissionText}>
              Notifications are not enabled. Enable them to receive important updates.
            </StyledText>
            <StyledButton
              title={isLoading ? 'Requesting...' : 'Enable Notifications'}
              onPress={requestPermissions}
              disabled={isLoading}
              style={styles.permissionButton}
            />
          </View>
        )}

        <View style={styles.toggleList}>
          {renderToggleItem(
            'pushNotifications',
            'Push Notifications',
            'Receive notifications on your device'
          )}
          
          {renderToggleItem(
            'prayerReminders',
            'Prayer Reminders',
            'Get reminded about your prayer requests and responses'
          )}
          
          {renderToggleItem(
            'eventNotifications',
            'Event Updates',
            'Notifications about upcoming events and registrations'
          )}
          
          {renderToggleItem(
            'donationReceipts',
            'Donation Receipts',
            'Receive confirmation when your donations are processed'
          )}
          
          {renderToggleItem(
            'generalUpdates',
            'General Updates',
            'News and updates from Koinonia Global'
          )}
        </View>

        <View style={styles.footer}>
          <StyledText variant="caption" style={styles.footerText}>
            You can change these settings at any time. Some notifications may still be sent for important account or security updates.
          </StyledText>
        </View>
      </StyledCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.md,
  },
  card: {
    padding: SPACING.lg,
  },
  title: {
    marginBottom: SPACING.lg,
    textAlign: 'center',
    color: COLORS.text,
  },
  permissionBanner: {
    backgroundColor: COLORS.warning + '20',
    borderColor: COLORS.warning,
    borderWidth: 1,
    borderRadius: 8,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    alignItems: 'center',
  },
  permissionText: {
    textAlign: 'center',
    marginBottom: SPACING.md,
    color: COLORS.text,
  },
  permissionButton: {
    minWidth: 150,
  },
  toggleList: {
    gap: SPACING.lg,
  },
  toggleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  toggleContent: {
    flex: 1,
    marginRight: SPACING.md,
  },
  toggleTitle: {
    marginBottom: SPACING.xs,
    color: COLORS.text,
  },
  toggleDescription: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  footer: {
    marginTop: SPACING.xl,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
});