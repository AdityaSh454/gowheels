// E2 · No internet
import { router } from 'expo-router';
import { Btn, EmptyState, Icon, Row, Screen, Spacer, Txt } from '../components/ui';
import { colors } from '../theme';

export default function Offline() {
  return (
    <Screen contentStyle={{ paddingBottom: 40 }}>
      <Spacer />
      <EmptyState icon="wifi-off" title="You’re offline" sub="Check your internet connection and try again." />
      <Btn label="Try again" icon="refresh-cw" onPress={() => router.back()} />
      <Spacer />
      <Row gap={6} style={{ justifyContent: 'center' }}>
        <Icon name="shield" size={16} color={colors.muted} />
        <Txt size={13} color={colors.muted}>Your booking details are saved on this phone</Txt>
      </Row>
    </Screen>
  );
}
