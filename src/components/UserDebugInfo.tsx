import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useUser } from '@/hooks/useUser';
import { COLORS, SPACING, TYPOGRAPHY } from '@/utils/constants';

export const UserDebugInfo: React.FC = () => {
  const { user, isFirstTime, isLoading, error, logout } = useUser();

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Loading user data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>User Debug Info</Text>
      
      <View style={styles.infoRow}>
        <Text style={styles.label}>First Time User:</Text>
        <Text style={styles.value}>{isFirstTime ? 'Yes' : 'No'}</Text>
      </View>

      {user && (
        <>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>{user.name}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Phone:</Text>
            <Text style={styles.value}>{user.phoneNumber}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Location:</Text>
            <Text style={styles.value}>{user.city}, {user.country}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Registered:</Text>
            <Text style={styles.value}>{user.registrationDate.toLocaleDateString()}</Text>
          </View>
        </>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
        </View>
      )}

      {user && (
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Reset App (Logout)</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    margin: SPACING.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  label: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  value: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    flex: 1,
    textAlign: 'right',
  },
  errorContainer: {
    backgroundColor: COLORS.error + '20',
    padding: SPACING.sm,
    borderRadius: 4,
    marginTop: SPACING.sm,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
  },
  logoutButton: {
    backgroundColor: COLORS.error,
    padding: SPACING.sm,
    borderRadius: 4,
    marginTop: SPACING.md,
  },
  logoutText: {
    ...TYPOGRAPHY.body,
    color: COLORS.background,
    textAlign: 'center',
    fontWeight: '600',
  },
});