import React from 'react';
import { View, StyleSheet } from 'react-native';
import { StyledText } from '../styled/StyledText';
import { StyledButton } from '../styled/StyledButton';
import { AnimatedPressable } from '../styled/AnimatedPressable';
import { COLORS, SPACING } from '../../utils/constants';

interface SuccessScreenProps {
  title: string;
  message: string;
  icon?: string;
  primaryAction?: {
    label: string;
    onPress: () => void;
  };
  secondaryAction?: {
    label: string;
    onPress: () => void;
  };
  children?: React.ReactNode;
  style?: any;
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({
  title,
  message,
  icon = '✅',
  primaryAction,
  secondaryAction,
  children,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.content}>
        <AnimatedPressable style={styles.iconContainer}>
          <StyledText style={styles.icon}>{icon}</StyledText>
        </AnimatedPressable>
        
        <StyledText variant="h1" style={styles.title}>
          {title}
        </StyledText>
        
        <StyledText variant="body" style={styles.message}>
          {message}
        </StyledText>

        {children && (
          <View style={styles.customContent}>
            {children}
          </View>
        )}
      </View>

      <View style={styles.actions}>
        {primaryAction && (
          <StyledButton
            title={primaryAction.label}
            onPress={primaryAction.onPress}
            style={styles.primaryButton}
          />
        )}
        
        {secondaryAction && (
          <StyledButton
            title={secondaryAction.label}
            onPress={secondaryAction.onPress}
            variant="outline"
            style={styles.secondaryButton}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: 400,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.success + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  icon: {
    fontSize: 48,
  },
  title: {
    textAlign: 'center',
    marginBottom: SPACING.lg,
    color: COLORS.text,
  },
  message: {
    textAlign: 'center',
    marginBottom: SPACING.xl,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  customContent: {
    width: '100%',
    alignItems: 'center',
  },
  actions: {
    width: '100%',
    gap: SPACING.md,
  },
  primaryButton: {
    width: '100%',
  },
  secondaryButton: {
    width: '100%',
  },
});