// E3 · Something went wrong
import { router } from 'expo-router';
import { Btn, EmptyState, Screen, Spacer, Txt } from '../components/ui';
import { colors, gradients } from '../theme';

export default function Oops() {
  return (
    <Screen contentStyle={{ paddingBottom: 40 }}>
      <Spacer />
      <EmptyState icon="alert-triangle" grad={gradients.red} color={colors.red} title="Something went wrong" sub="We couldn’t load this page. Please try again in a moment." />
      <Btn label="Retry" icon="refresh-cw" onPress={() => router.back()} />
      <Btn label="Contact support" kind="text" onPress={() => router.replace('/help')} />
      <Spacer />
      <Txt size={12} color={colors.light} center>Error code: 503 · Ref A7F2</Txt>
    </Screen>
  );
}
