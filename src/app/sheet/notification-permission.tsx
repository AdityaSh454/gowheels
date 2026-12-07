// E6 · Notification permission
import { View } from 'react-native';
import { router } from 'expo-router';
import { Btn, GradientBox, Icon, Sheet, Txt } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { colors, gradients } from '../../theme';

export default function NotificationPermission() {
  const { prefs, setPrefs } = useApp();
  return (
    <Sheet title="">
      <View style={{ alignItems: 'center', gap: 14 }}>
        <GradientBox colors={gradients.amber} horizontal={false} style={{ width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="bell" size={36} color={colors.orange} />
        </GradientBox>
        <Txt size={22} weight="bold" center>Get trip reminders</Txt>
        <Txt size={14} color={colors.muted} center>We’ll remind you before pickup and return, and tell you when refunds are processed.</Txt>
      </View>
      <Btn label="Turn on notifications" onPress={() => { setPrefs({ ...prefs, trips: true }); router.back(); }} />
      <Btn label="Maybe later" kind="text" onPress={() => router.back()} />
    </Sheet>
  );
}
