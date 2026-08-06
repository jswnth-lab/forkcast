import { DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { hasCompletedOnboarding } from '@/lib/settings';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    hasCompletedOnboarding()
      .then((completed) => {
        if (!completed) {
          router.replace('/onboarding');
        }
      })
      .finally(() => {
        SplashScreen.hideAsync();
      });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding-info" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding-goal" options={{ headerShown: false }} />
          <Stack.Screen name="food-detail" options={{ presentation: 'modal', title: 'Food Detail' }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
