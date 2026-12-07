// S1 · Splash — shows the brand for a moment, then opens onboarding.
import { useEffect } from 'react';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Screen, Spacer, Txt } from '../components/ui';
import { LogoMark, Wordmark } from '../components/logo';
import { useApp } from '../store/AppStore';
import { colors } from '../theme';

export default function Splash() {
  const { authReady, catalogReady, session, demo } = useApp();
  useEffect(() => {
    if (!authReady || !catalogReady) return;
    const t = setTimeout(() => router.replace(!demo && session ? '/home' : '/onboarding'), 900);
    return () => clearTimeout(t);
  }, [authReady, catalogReady, session, demo]);
  return (
    <Screen bg="brand" scroll={false} contentStyle={{ alignItems: 'center', paddingBottom: 48 }}>
      <StatusBar style="light" />
      <Spacer />
      <LogoMark size={88} />
      <Wordmark size={34} onDark />
      <Txt size={14} weight="medium" color="#AFC0EE" style={{ marginTop: -8 }}>Cars & bikes on rent</Txt>
      <Spacer />
      <Txt size={12} weight="medium" color="#7F91C0">Self-drive  ·  Hourly  ·  Daily</Txt>
    </Screen>
  );
}
