import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Event, formatEventDate, getTimeUntilEvent, canRegisterForEvent } from '@/utils/eventModels';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

interface EventCardProps {
  event: Event;
  onPress: (event: Event) => void;
  layout?: 'card' | 'list';
}

export const EventCard: React.FC<EventCardProps> = ({ 
  event, 
  onPress, 
  layout = 'card' 
}) => {
  const handlePress = () => {
    onPress(event);
  };

  const renderCardLayout = () => (
    <TouchableOpacity style={styles.cardContainer} onPress={handlePress}>
      {event.imageUrl && (
        <Image source={{ uri: event.imageUrl }} style={styles.cardImage} />
      )}
      <View style={styles.cardContent}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryIcon}>{event.category.icon}</Text>
          <Text style={styles.categoryText}>{event.category.name}</Text>
        </View>
        
        <Text style={styles.cardTitle} numberOfLines={2}>
          {event.title}
        </Text>
        
        <Text style={styles.cardDescription} numberOfLines={2}>
          {event.shortDescription}
        </Text>
        
        <View style={styles.cardDetails}>
          <View style={styles.dateContainer}>
            <Text style={styles.dateIcon}>📅</Text>
            <Text style={styles.dateText}>
              {formatEventDate(event.startDate, event.endDate)}
            </Text>
          </View>
          
          <View style={styles.locationContainer}>
            <Text style={styles.locationIcon}>
              {event.location.isVirtual ? '💻' : '📍'}
            </Text>
            <Text style={styles.locationText} numberOfLines={1}>
              {event.location.name}
            </Text>
          </View>
        </View>
        
        <View style={styles.cardFooter}>
          <View style={styles.attendeeInfo}>
            <Text style={styles.attendeeText}>
              {event.currentAttendees}
              {event.maxAttendees && ` / ${event.maxAttendees}`} attending
            </Text>
          </View>
          
          <View style={styles.statusContainer}>
            {canRegisterForEvent(event) && (
              <View style={styles.registrationBadge}>
                <Text style={styles.registrationText}>Registration Open</Text>
              </View>
            )}
            {event.isFree && (
              <View style={styles.freeBadge}>
                <Text style={styles.freeText}>FREE</Text>
              </View>
            )}
          </View>
        </View>
        
        <Text style={styles.timeUntil}>
          {getTimeUntilEvent(event.startDate)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderListLayout = () => (
    <TouchableOpacity style={styles.listContainer} onPress={handlePress}>
      <View style={styles.listImageContainer}>
        {event.imageUrl ? (
          <Image source={{ uri: event.imageUrl }} style={styles.listImage} />
        ) : (
          <View style={styles.listImagePlaceholder}>
            <Text style={styles.listImageIcon}>{event.category.icon}</Text>
          </View>
        )}
      </View>
      
      <View style={styles.listContent}>
        <View style={styles.listHeader}>
          <Text style={styles.listTitle} numberOfLines={1}>
            {event.title}
          </Text>
          <Text style={styles.listTimeUntil}>
            {getTimeUntilEvent(event.startDate)}
          </Text>
        </View>
        
        <Text style={styles.listDescription} numberOfLines={1}>
          {event.shortDescription}
        </Text>
        
        <View style={styles.listDetails}>
          <Text style={styles.listDate}>
            📅 {formatEventDate(event.startDate, event.endDate)}
          </Text>
          <Text style={styles.listLocation} numberOfLines={1}>
            {event.location.isVirtual ? '💻' : '📍'} {event.location.name}
          </Text>
        </View>
        
        <View style={styles.listFooter}>
          <Text style={styles.listAttendees}>
            {event.currentAttendees} attending
          </Text>
          <View style={styles.listBadges}>
            {event.isFree && (
              <View style={styles.listFreeBadge}>
                <Text style={styles.listFreeText}>FREE</Text>
              </View>
            )}
            {canRegisterForEvent(event) && (
              <View style={styles.listRegistrationBadge}>
                <Text style={styles.listRegistrationText}>Open</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return layout === 'card' ? renderCardLayout() : renderListLayout();
};

const styles = StyleSheet.create({
  // Card Layout Styles
  cardContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  cardContent: {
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
    fontSize: 12,
    marginRight: SPACING.xs,
  },
  categoryText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontWeight: '600',
  },
  cardTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  cardDescription: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  cardDetails: {
    marginBottom: SPACING.md,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  dateIcon: {
    fontSize: 14,
    marginRight: SPACING.xs,
  },
  dateText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    flex: 1,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    fontSize: 14,
    marginRight: SPACING.xs,
  },
  locationText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  attendeeInfo: {
    flex: 1,
  },
  attendeeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  registrationBadge: {
    backgroundColor: COLORS.success + '20',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: SPACING.xs,
  },
  registrationText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.success,
    fontSize: 10,
    fontWeight: '600',
  },
  freeBadge: {
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: SPACING.xs,
  },
  freeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '600',
  },
  timeUntil: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontWeight: '600',
    textAlign: 'center',
  },

  // List Layout Styles
  listContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    marginBottom: SPACING.sm,
    padding: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  listImageContainer: {
    marginRight: SPACING.sm,
  },
  listImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  listImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listImageIcon: {
    fontSize: 24,
  },
  listContent: {
    flex: 1,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.xs,
  },
  listTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: SPACING.xs,
  },
  listTimeUntil: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontWeight: '600',
  },
  listDescription: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    fontSize: 13,
  },
  listDetails: {
    marginBottom: SPACING.xs,
  },
  listDate: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  listLocation: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  listFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listAttendees: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  listBadges: {
    flexDirection: 'row',
  },
  listFreeBadge: {
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 1,
    borderRadius: 6,
    marginLeft: SPACING.xs,
  },
  listFreeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '600',
  },
  listRegistrationBadge: {
    backgroundColor: COLORS.success + '20',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 1,
    borderRadius: 6,
    marginLeft: SPACING.xs,
  },
  listRegistrationText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.success,
    fontSize: 9,
    fontWeight: '600',
  },
});
