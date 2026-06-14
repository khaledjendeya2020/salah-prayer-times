/**
 * @file app/_layout.tsx
 * @purpose Root layout — wraps every screen with required providers.
 * Order matters: QueryClient → Theme → i18n → Navigation
 */
import { persister, queryClient } from '@core/api/query.client';
import { ThemeProvider } from '@core/theme/ThemeProvider';
import { useNotificationSetup } from '@features/notifications/useNotificationSetup';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../core/i18n/i18n.config'; // init i18n before renders

function AppInit() {
  // Sets up notification listeners, token registration
  useNotificationSetup();
  return null;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{ persister }}
        >
          <ThemeProvider>
            <AppInit />
            <StatusBar style="auto" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen
                name="prayer/[name]"
                options={{ presentation: 'modal', headerShown: true }}
              />
            </Stack>
          </ThemeProvider>
        </PersistQueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}