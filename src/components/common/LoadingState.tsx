import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { StyledText } from '../styled/StyledText';
import { COLORS, SPACING } from '../../utils/constants';

interface LoadingStateProps {
  message?: string;
  size?: 'small' | 'large';
  color?: string;
  style?: any;
  showMessage?: boolean;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading...',
  size = 'large',
  color = COLORS.primary,
  style,
  showMessage = true,
}) => {
  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size={size} color={color} />
      {showMessage && (
        <StyledText variant="body" style={styles.message}>
          {message}
        </StyledText>
      )}
    </View>
  );
};

interface LoadingOverlayProps extends LoadingStateProps {
  visible: boolean;
  transparent?: boolean;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  transparent = false,
  ...props
}) => {
  if (!visible) return null;

  return (
    <View style={[
      styles.overlay,
      transparent && styles.transparentOverlay
    ]}>
      <View style={styles.overlayContent}>
        <LoadingState {...props} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  message: {
    marginTop: SPACING.md,
    textAlign: 'center',
    color: COLORS.textSecondary,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  transparentOverlay: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  overlayContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.xl,
    minWidth: 120,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});