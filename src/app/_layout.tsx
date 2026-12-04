import { Inter_400Regular, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ensureSession } from '@/lib/supabase';
import { colors, fonts, spacing } from '@/theme';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    ensureSession()
      .then(() => setSessionReady(true))
      .catch((e: Error) => setSessionError(e.message));
  }, []);

  const fontsDone = fontsLoaded || !!fontError;
  const ready = fontsDone && (sessionReady || !!sessionError);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // Keep the splash screen until fonts and the Supabase session are ready.
  if (!ready) return null;

  if (sessionError) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorTitle}>Не удалось подключиться</Text>
        <Text style={styles.errorText}>Проверь интернет и перезапусти приложение.</Text>
        <Text style={styles.errorDetails}>{sessionError}</Text>
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  error: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  errorTitle: { fontFamily: fonts.heading, fontSize: 22, color: colors.text },
  errorText: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted },
  errorDetails: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
});
