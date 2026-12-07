// H4 · Listing submitted
import { View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, EmptyState, Icon, Row, Screen, Spacer, Txt } from '../../../components/ui';
import { useApp } from '../../../store/AppStore';
import { colors, gradients } from '../../../theme';

const STEPS = [
  ['Submitted', 'Just now', true],
  ['Photos & documents check', 'Within 24 hours', false],
  ['Listing goes live', 'You’ll get a notification', false],
] as const;

export default function HostSubmitted() {
  const { resetDraft } = useApp();
  return (
    <Screen contentStyle={{ paddingBottom: 40 }}>
      <Spacer />
      <EmptyState icon="check" grad={gradients.green} color={colors.green} title="Listing submitted!" sub="We’ll review your vehicle and let you know once it’s live." />
      <Card gap={0}>
        {STEPS.map(([t, s, done], i) => (
          <Row key={t} gap={12} center={false}>
            <View style={{ alignItems: 'center' }}>
              <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? colors.green : colors.soft }}>
                {done ? <Icon name="check" size={14} color={colors.white} /> : <Txt size={12} weight="semibold" color={colors.muted}>{String(i + 1)}</Txt>}
              </View>
              {i < STEPS.length - 1 && <View style={{ width: 2, height: 28, backgroundColor: colors.line }} />}
            </View>
            <View style={{ flex: 1, paddingBottom: 12 }}>
              <Txt size={14} weight="semibold">{t}</Txt>
              <Txt size={12} color={colors.muted}>{s}</Txt>
            </View>
          </Row>
        ))}
      </Card>
      <Btn label="View my listings" onPress={() => router.dismissTo('/host')} />
      <Btn label="List another vehicle" kind="text" onPress={() => { resetDraft(); router.replace('/host/new/details'); }} />
    </Screen>
  );
}
