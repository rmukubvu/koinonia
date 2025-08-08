import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { StyledText } from '../styled/StyledText';
import { StyledButton } from '../styled/StyledButton';
import { StyledCard } from '../styled/StyledCard';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryText?: string;
  style?: ViewStyle;
  variant?: 'inline' | 'card' | 'banner';
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  title = 'Error',
  message,
  onRetry,
  retryText = 'Try Again',
  style,
  variant = 'card',
}) => {
  const renderContent = () => (
    <>
      {title && (
        <StyledText variant="h3" style={styles.title}>
          {title}
        </StyledText>
      )}
      
      <StyledText variant="body" style={styles.message}>
        {message}
      </StyledText>

      {onRetry && (
        <StyledButton
          title={retryText}
          onPress={onRetry}
          style={styles.retryButton}
          variant="outline"
        />
      )}
    </>
  );

  switch (variant) {
    case 'inline':
      return (
        <View style={StyleSheet.flatten([styles.inlineContainer, style])}>
          {renderContent()}
        </View>
      );

    case 'banner':
      return (
        <View style={StyleSheet.flatten([styles.bannerContainer, style])}>
          {renderContent()}
        </View>
      );

    case 'card':
    default:
      return (
        <StyledCard style={StyleSheet.flatten([styles.cardContainer, style])}>
          {renderContent()}
        </StyledCard>
      );
  }
};

const styles = StyleSheet.create({
  cardContainer: {
    padding: 20,
    alignItems: 'center',
    margin: 16,
  },
  inlineContainer: {
    padding: 16,
    alignItems: 'center',
  },
  bannerContainer: {
    backgroundColor: '#fee',
    borderColor: '#fcc',
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
  },
  title: {
    color: '#e74c3c',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    minWidth: 100,
  },
});