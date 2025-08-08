import React, { useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Share,
  TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { Button } from '@/components/common/Button';
import { 
  Event, 
  formatEventDate 
} from '@/utils/eventModels';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

type RootStackParamList = {
  EventRegistrationConfirmation: { 
    event: Event; 
    registrationId: string;
    ticketNumber: string;
  };
  Events: undefined;
  EventDetails: { eventId: string };
};

type EventRegistrationConfirmationScreenRouteProp = RouteProp<RootStackParamList, 'EventRegistrationConfirmation'>;
type EventRegistrationConfirmationScreenNavigationProp = StackNavigationProp<RootStackParamList, 'EventRegistrationConfirmation'>;

interface EventRegistrationConfirmationScreenProps {
  route: EventRegistrationConfirmationScreenRouteProp;
  navigation: EventRegistrationConfirmationScreenNavigationProp;
}

export const EventRegistrationConfirmationScreen: React.FC<EventRegistrationConfirmationScreenProps> = ({ 
  route, 
  navigation 
}) => {
  const { event, registrationId, ticketNumber } = route.params;

  const handleShareTicket = useCallback(async () => {
    try {
      await Share.share({
        message: `🎟️ I'm registered for ${event.title}!\n\nTicket #: ${ticketNumber}\nDate: ${formatEventDate(event.startDate, event.endDate)}\nLocation: ${event.location.name}\n\nSee you there! 🙏`,
        title: `${event.title} - Registration Confirmation`,
      });
    } catch (error) {
      console.error('Error sharing ticket:', error);
    }
  }, [event, ticketNumber]);

  const handleBackToEvents = useCallback(() => {
    navigation.navigate('Events');
  }, [navigation]);

  const handleViewEventDetails = useCallback(() => {
    navigation.navigate('EventDetails', { eventId: event.id });
  }, [navigation, event.id]);

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="Registration Confirmed" />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Success Icon */}
        <View style={styles.successSection}>
          <View style={styles.successIcon}>
            <Text style={styles.successEmoji}>✅</Text>
          </View>
          <Text style={styles.successTitle}>Registration Successful!</Text>
          <Text style={styles.successMessage}>
            You're all set for this event. A confirmation email has been sent to you.
          </Text>
        </View>

        {/* Digital Ticket */}
        <View style={styles.ticketContainer}>
          <View style={styles.ticketHeader}>
            <Text style={styles.ticketTitle}>Digital Ticket</Text>
            <TouchableOpacity onPress={handleShareTicket} style={styles.shareButton}>
              <Text style={styles.shareButtonText}>Share</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.ticket}>
            <View style={styles.ticketContent}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              
              <View style={styles.ticketDetails}>
                <View style={styles.ticketRow}>
                  <Text style={styles.ticketLabel}>Ticket Number</Text>
                  <Text style={styles.ticketValue}>{ticketNumber}</Text>
                </View>
                
                <View style={styles.ticketRow}>
                  <Text style={styles.ticketLabel}>Date & Time</Text>
                  <Text style={styles.ticketValue}>
                    {formatEventDate(event.startDate, event.endDate)}
                  </Text>
                </View>
                
                <View style={styles.ticketRow}>
                  <Text style={styles.ticketLabel}>Location</Text>
                  <Text style={styles.ticketValue}>{event.location.name}</Text>
                </View>
                
                {event.location.address && (
                  <View style={styles.ticketRow}>
                    <Text style={styles.ticketLabel}>Address</Text>
                    <Text style={styles.ticketValue}>{event.location.address}</Text>
                  </View>
                )}
                
                <View style={styles.ticketRow}>
                  <Text style={styles.ticketLabel}>Registration ID</Text>
                  <Text style={styles.ticketValue}>{registrationId}</Text>
                </View>
              </View>
            </View>
            
            {/* Ticket Stub */}
            <View style={styles.ticketStub}>
              <View style={styles.stubContent}>
                <Text style={styles.stubText}>Present this ticket at the event</Text>
                <Text style={styles.stubTicketNumber}>#{ticketNumber}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Event Information */}
        <View style={styles.eventInfoSection}>
          <Text style={styles.sectionTitle}>Event Information</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>📅</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>When</Text>
                <Text style={styles.infoValue}>
                  {formatEventDate(event.startDate, event.endDate)}
                </Text>
              </View>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>
                {event.location.isVirtual ? '💻' : '📍'}
              </Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Where</Text>
                <Text style={styles.infoValue}>{event.location.name}</Text>
                {event.location.address && (
                  <Text style={styles.infoSubValue}>{event.location.address}</Text>
                )}
              </View>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>🎫</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Admission</Text>
                <Text style={[styles.infoValue, event.isFree && styles.freeText]}>
                  {event.isFree ? 'FREE' : `${event.currency || '$'}${event.price}`}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Important Notes */}
        <View style={styles.notesSection}>
          <Text style={styles.sectionTitle}>Important Notes</Text>
          <View style={styles.notesList}>
            <Text style={styles.noteItem}>
              • Please arrive 15 minutes before the event starts
            </Text>
            <Text style={styles.noteItem}>
              • Bring a valid ID for verification
            </Text>
            <Text style={styles.noteItem}>
              • This ticket is non-transferable
            </Text>
            <Text style={styles.noteItem}>
              • Check your email for additional event details
            </Text>
            {event.location.isVirtual && (
              <Text style={styles.noteItem}>
                • Virtual event link will be sent 1 hour before start time
              </Text>
            )}
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.contactSection}>
          <Text style={styles.sectionTitle}>Need Help?</Text>
          <Text style={styles.contactText}>
            If you have any questions about this event, please contact:
          </Text>
          <Text style={styles.contactEmail}>{event.organizer.email}</Text>
          {event.organizer.phone && (
            <Text style={styles.contactPhone}>{event.organizer.phone}</Text>
          )}
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <Button
          title="View Event Details"
          variant="outline"
          onPress={handleViewEventDetails}
          style={styles.actionButton}
        />
        <Button
          title="Back to Events"
          variant="primary"
          onPress={handleBackToEvents}
          style={styles.actionButton}
        />
      </View>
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
  successSection: {
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.surface,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.success + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  successEmoji: {
    fontSize: 40,
  },
  successTitle: {
    ...TYPOGRAPHY.h1,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  successMessage: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  ticketContainer: {
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  ticketTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
  },
  shareButton: {
    padding: SPACING.sm,
  },
  shareButtonText: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    fontWeight: '600',
  },
  ticket: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  ticketContent: {
    padding: SPACING.md,
  },
  eventTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  ticketDetails: {
    gap: SPACING.sm,
  },
  ticketRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  ticketLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    flex: 1,
  },
  ticketValue: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  ticketStub: {
    backgroundColor: COLORS.primary + '10',
    borderTopWidth: 2,
    borderTopColor: COLORS.border,
    borderStyle: 'dashed',
    padding: SPACING.md,
  },
  stubContent: {
    alignItems: 'center',
  },
  stubText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  stubTicketNumber: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primary,
    fontWeight: '600',
  },
  eventInfoSection: {
    padding: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoIcon: {
    fontSize: 20,
    marginRight: SPACING.sm,
    marginTop: 2,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  infoSubValue: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  freeText: {
    color: COLORS.success,
    fontWeight: '600',
  },
  notesSection: {
    padding: SPACING.md,
  },
  notesList: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  noteItem: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  contactSection: {
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },
  contactText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    lineHeight: 22,
  },
  contactEmail: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  contactPhone: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    fontWeight: '600',
  },
  footer: {
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
    gap: SPACING.sm,
  },
  actionButton: {
    width: '100%',
  },
});
