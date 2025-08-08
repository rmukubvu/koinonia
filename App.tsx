import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreenExpo from 'expo-splash-screen';
import { store } from './src/store';
import { RootNavigator } from './src/navigation/RootNavigator';
import { SplashScreen } from './src/components/SplashScreen';
import { ErrorBoundary } from './src/components/common/ErrorBoundary';
import { ToastContainer } from './src/components/common/Toast';
import { errorService } from './src/services/errorService';
import { notificationService } from './src/services/notificationService';
import { supabaseIntegration } from './src/services/supabaseIntegration';
import { COLORS } from './src/utils/constants';

// Prevent the splash screen from auto-hiding
SplashScreenExpo.preventAutoHideAsync();

export default function App() {
  const [isAppReady, setIsAppReady] = useState(false);
  const [showCustomSplash, setShowCustomSplash] = useState(true);

  useEffect(() => {
    async function prepare() {
      try {
        // Initialize Supabase integration (includes notification service)
        await supabaseIntegration.initialize();
        
        // Pre-load fonts, make any API calls you need to do here
        // For now, we'll just simulate some loading time
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (e) {
        console.warn('App initialization error:', e);
        errorService.logError(e as Error, { type: 'app_initialization_error' });
      } finally {
        // Tell the application to render
        setIsAppReady(true);
        // Hide the expo splash screen
        await SplashScreenExpo.hideAsync();
      }
    }

    prepare();
  }, []);

  const handleSplashFinish = () => {
    setShowCustomSplash(false);
  };

  if (!isAppReady) {
    return null;
  }

  if (showCustomSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        // Log critical app errors
        errorService.logError(error, {
          type: 'app_crash',
          componentStack: errorInfo.componentStack,
        });
      }}
    >
      <Provider store={store}>
        <SafeAreaProvider>
          <NavigationContainer>
            <StatusBar style="auto" backgroundColor={COLORS.surface} />
            <RootNavigator />
            <ToastContainer />
          </NavigationContainer>
        </SafeAreaProvider>
      </Provider>
    </ErrorBoundary>
  );
}
