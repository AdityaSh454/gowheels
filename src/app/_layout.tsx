import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { AppProvider } from '../store/AppStore';

SplashScreen.preventAutoHideAsync().catch(() => {});

const sheet = { presentation: 'transparentModal', animation: 'slide_from_bottom', contentStyle: { backgroundColor: 'transparent' } } as const;

export default function RootLayout() {
  const [loaded] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) return null;

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: '#FFFFFF' } }}>
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="sheet/location" options={sheet} />
          <Stack.Screen name="sheet/dates" options={sheet} />
          <Stack.Screen name="sheet/filters" options={sheet} />
          <Stack.Screen name="sheet/extend/[id]" options={sheet} />
          <Stack.Screen name="sheet/camera-permission" options={sheet} />
          <Stack.Screen name="sheet/notification-permission" options={sheet} />
        </Stack>
      </AppProvider>
    </SafeAreaProvider>
  );
}
