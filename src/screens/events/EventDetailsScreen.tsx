import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity,
  Alert,
  Share
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { 
  useGetEventByIdQuery, 
  useRegisterForEventMutation,
  useGetUserRegistrationsQuery 
} from '@/store/api/eventsApi';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { 
  Event, 
  formatEventDate, 
  getTimeUntilEvent, 
  canRegisterForEvent,
  isEventFull 
} from '@/utils/eventModels';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

type RootStackParamList = {
  EventDetails: { eventId: string };
  EventRegistration: { event: Event };
};

type EventDetailsScreenRouteProp = RouteProp<RootStackParamList, 'EventDetails'>;
type EventDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'EventDetails'>;

interface EventDetailsScreenProps {
  route: EventDetailsScreenRouteProp;
  navigation: EventDetailsScreenNavigationProp;
}

export const EventDetailsScreen: React.FC<EventDetailsScreenProps> = ({ 
  route, 
  navigation 
}) => {
  const { eventId } = route.params;
  const [isRegistering, setIsRegistering] = useState(false);

  const { 
    data: event, 
    isLoading, 
    error, 
    refetch 
  } = useGetEventByIdQuery(eventId);

  const { data: userRegistrations } = useGetUserRegistrationsQuery();
  
  const [registerForEvent] = useRegisterForEventMutation();

  // Check if user is already registered for this event
  const isUserRegistered = userRegistrations?.some(
    registration => registration.eventId === eventId && registration.status === 'confirmed'
  );

  const handleRegister = useCallback(async () => {
    if (!event) return;

    if (event.registrationRequired) {
      // Navigate to registration form
      navigation.navigate('EventRegistration', { event });
    } else {
      // Quick registration for events that don't require detailed info
      setIsRegistering(true);
      try {
        const result = await registerForEvent({
          eventId: event.id,
          attendeeName: 'Current User', // This would come from user context
          attendeeEmail: 'user@example.com', // This would come from user context
          attendeePhone: '+1234567890', // This would come from user context
        }).unwrap();

        Alert.alert(
          'Registration Successful!',
          result.confirmationMessage,
          [{ text: 'OK' }]
        );
      } catch (error) {
        Alert.alert(
          'Registration Failed',
          'Unable to register for this event. Please try again.',
          [{ text: 'OK' }]
        );
      } finally {
        setIsRegistering(false);
      }
    }
  }, [event, navigation, registerForEvent]);

  const handleShare = useCallback(async () => {
    if (!event) return;

    try {
      await Share.share({
        message: `Check out this event: ${event.title}\n\n${event.description}\n\nDate: ${formatEventDate(event.startDate, event.endDate)}\nLocation: ${event.location.name}`,
        title: event.title,
      });
    } catch (error) {
      console.error('Error sharing event:', error);
    }
  }, [event]);

  const renderRegistrationButton = () => {
    if (!event) return null;

    if (isUserRegistered) {
      return (
        <Button
          title="✓ Registered"
          variant="primary"
          onPress={() => {}}
          disabled
          style={styles.registrationButton}
        />
      );
    }

    if (!canRegisterForEvent(event)) {
      return (
        <Button
          title="Registration Closed"
          variant="secondary"
          onPress={() => {}}
          disabled
          style={styles.registrationButton}
        />
      );
    }

    if (isEventFull(event)) {
      return (
        <Button
          title="Event Full"
          variant="secondary"
          onPress={() => {}}
          disabled
          style={styles.registrationButton}
        />
      );
    }

    return (
      <Button
        title={event.isFree ? "Register for Free" : "Register Now"}
        variant="primary"
        onPress={handleRegister}
        loading={isRegistering}
        style={styles.registrationButton}
      />
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.headerContainer}>
          <ScreenHeader title="Event Details" />
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="large" />
          <Text style={styles.loadingText}>Loading event details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !event) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.headerContainer}>
          <ScreenHeader title="Event Details" />
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>
        <EmptyState
          title="Event Not Found"
          message="Unable to load event details. Please try again."
          icon="⚠️"
          actionText="Retry"
          onAction={refetch}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <ScreenHeader title="Event Details" />
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
            <Text style={styles.shareButtonText}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {event.imageUrl && (
          <Image source={{ uri: event.imageUrl }} style={styles.eventImage} />
        )}
        
        <View style={styles.content}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryIcon}>{event.category.icon}</Text>
            <Text style={styles.categoryText}>{event.category.name}</Text>
          </View>
          
          <Text style={styles.title}>{event.title}</Text>
          
          <Text style={styles.timeUntil}>
            {getTimeUntilEvent(event.startDate)}
          </Text>
          
          <View style={styles.detailsSection}>
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>📅</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Date & Time</Text>
                <Text style={styles.detailValue}>
                  {formatEventDate(event.startDate, event.endDate)}
                </Text>
              </View>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>
                {event.location.isVirtual ? '💻' : '📍'}
              </Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Location</Text>
                <Text style={styles.detailValue}>{event.location.name}</Text>
                {event.location.address && (
                  <Text style={styles.detailSubValue}>{event.location.address}</Text>
                )}
              </View>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>👥</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Attendees</Text>
                <Text style={styles.detailValue}>
                  {event.currentAttendees}
                  {event.maxAttendees && ` / ${event.maxAttendees}`} registered
                </Text>
              </View>
            </View>
            
            {event.isFree && (
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>💰</Text>
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Price</Text>
                  <Text style={[styles.detailValue, styles.freeText]}>FREE</Text>
                </View>
              </View>
            )}
          </View>
          
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>About This Event</Text>
            <Text style={styles.description}>{event.description}</Text>
          </View>
          
          {event.tags.length > 0 && (
            <View style={styles.tagsSection}>
              <Text style={styles.sectionTitle}>Tags</Text>
              <View style={styles.tagsContainer}>
                {event.tags.map((tag, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>#{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          
          <View style={styles.organizerSection}>
            <Text style={styles.sectionTitle}>Organizer</Text>
            <Text style={styles.organizerName}>{event.organizer.name}</Text>
            <Text style={styles.organizerEmail}>{event.organizer.email}</Text>
          </View>
        </View>
      </ScrollView>
      
      <View style={styles.footer}>
        {renderRegistrationButton()}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: SPACING.sm,
    marginRight: SPACING.sm,
  },
  backButtonText: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  shareButton: {
    padding: SPACING.sm,
  },
  shareButtonText: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  eventImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  content: {
    padding: SPACING.md,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: SPACING.sm,
  },
  categoryIcon: {
    fontSize: 14,
    marginRight: SPACING.xs,
  },
  categoryText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontWeight: '600',
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  timeUntil: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: SPACING.lg,
  },
  detailsSection: {
    marginBottom: SPACING.lg,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  detailIcon: {
    fontSize: 20,
    marginRight: SPACING.sm,
    marginTop: 2,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  detailValue: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  detailSubValue: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  freeText: {
    color: COLORS.success,
    fontWeight: '600',
  },
  descriptionSection: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  description: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  tagsSection: {
    marginBottom: SPACING.lg,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: COLORS.border,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    marginRight: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  tagText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  organizerSection: {
    marginBottom: SPACING.xl,
  },
  organizerName: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: 2,
  },
  organizerEmail: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  footer: {
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  registrationButton: {
    width: '100%',
  },
});
