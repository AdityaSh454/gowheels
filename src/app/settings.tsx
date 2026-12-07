// A7 · Settings
import { router } from 'expo-router';
import { Txt, ListGroup, Screen, Toggle, TopBar } from '../components/ui';
import { useApp } from '../store/AppStore';
import { colors } from '../theme';

export default function Settings() {
  const { prefs, setPrefs } = useApp();
  return (
    <Screen contentStyle={{ gap: 10 }}>
      <TopBar title="Settings" />
      <Txt size={13} weight="medium" color={colors.muted}>Preferences</Txt>
      <ListGroup
        items={[
          { icon: 'globe', label: 'Language', value: prefs.language, onPress: () => setPrefs({ ...prefs, language: prefs.language === 'English' ? 'हिन्दी' : 'English' }) },
          { icon: 'bell', label: 'Trip updates', right: <Toggle value={prefs.trips} onChange={(trips) => setPrefs({ ...prefs, trips })} /> },
          { icon: 'tag', label: 'Offers & promotions', right: <Toggle value={prefs.offers} onChange={(offers) => setPrefs({ ...prefs, offers })} /> },
          { icon: 'message-circle', label: 'WhatsApp messages', right: <Toggle value={prefs.whatsapp} onChange={(whatsapp) => setPrefs({ ...prefs, whatsapp })} /> },
        ]}
      />
      <Txt size={13} weight="medium" color={colors.muted} style={{ paddingTop: 8 }}>Account</Txt>
      <ListGroup
        items={[
          { icon: 'phone', label: 'Change mobile number', onPress: () => router.push('/login') },
          { icon: 'lock', label: 'Privacy & data' },
          { icon: 'bell', label: 'Notification permission', onPress: () => router.push('/sheet/notification-permission') },
          { icon: 'trash-2', label: 'Delete account', color: colors.red },
        ]}
      />
      <Txt size={13} weight="medium" color={colors.muted} style={{ paddingTop: 8 }}>About</Txt>
      <ListGroup
        items={[
          { icon: 'info', label: 'App version', right: <Txt size={13} color={colors.muted}>1.0.0</Txt> },
          { icon: 'star', label: 'Rate GoWheels' },
          { icon: 'file-text', label: 'Terms & privacy policy' },
          { icon: 'wifi-off', label: 'Preview: offline screen', onPress: () => router.push('/offline') },
          { icon: 'alert-triangle', label: 'Preview: error screen', onPress: () => router.push('/oops') },
        ]}
      />
    </Screen>
  );
}
