import { GFSDidot_400Regular, useFonts } from '@expo-google-fonts/gfs-didot';
import * as Crypto from 'expo-crypto';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { setupDailyReminder } from '../src/notifications';
import { useStore } from '../src/store/useStore';
import { colors } from '../src/theme';

void SplashScreen.preventAutoHideAsync().catch(() => {});

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ GFSDidot_400Regular });
  const [hydrated, setHydrated] = useState(useStore.persist.hasHydrated());

  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => setHydrated(true));
    return unsub;
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const s = useStore.getState();
    if (!s.deviceId) {
      s.setDeviceId(Crypto.randomUUID().replace(/-/g, ''));
    }
    // Refresh the daily reminder (rotates the message text too).
    if (s.onboarded && s.settings.remindersOn) {
      void setupDailyReminder(s.settings.reminderHour, s.settings.reminderMinute, s.name);
    }
  }, [hydrated]);

  useEffect(() => {
    if (fontsLoaded && hydrated) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, hydrated]);

  if (!fontsLoaded || !hydrated) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.cream },
          animation: 'fade',
        }}
      />
    </SafeAreaProvider>
  );
}
