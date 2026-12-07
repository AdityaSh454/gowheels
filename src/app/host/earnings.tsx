// H8 · Earnings
import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, GradientBox, ListGroup, Row, Screen, Segmented, SectionTitle, TopBar, Txt } from '../../components/ui';
import { rupees } from '../../utils/format';
import { colors, gradients } from '../../theme';

const DATA = {
  Week: { total: 7400, labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], bars: [0, 2500, 0, 0, 2500, 2400, 0], trips: 2, days: 3 },
  Month: { total: 18400, labels: ['W1', 'W2', 'W3', 'W4'], bars: [4200, 3600, 3200, 7400], trips: 6, days: 8 },
  Year: { total: 18400, labels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], bars: [0, 0, 0, 0, 0, 0, 0, 0, 3600, 14800, 0, 0], trips: 6, days: 8 },
};

export default function Earnings() {
  const [p, setP] = useState<keyof typeof DATA>('Month');
  const d = DATA[p];
  const max = Math.max(...d.bars, 1);
  return (
    <Screen contentStyle={{ gap: 16 }}>
      <TopBar title="Earnings" />
      <Segmented options={['Week', 'Month', 'Year'] as const} value={p} onChange={setP} />
      <GradientBox colors={gradients.primary} style={{ borderRadius: 20, padding: 18, gap: 14 }}>
        <View>
          <Txt size={13} color="rgba(255,255,255,0.8)">{`Earned this ${p.toLowerCase()}`}</Txt>
          <Txt size={30} weight="bold" color={colors.white}>{rupees(d.total)}</Txt>
        </View>
        <Row gap={6} center={false} style={{ alignItems: 'flex-end', height: 90 }}>
          {d.bars.map((b, i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <View style={{ width: '70%', height: Math.max(4, (b / max) * 70), borderRadius: 4, backgroundColor: b ? colors.white : 'rgba(255,255,255,0.25)' }} />
              <Txt size={10} color="rgba(255,255,255,0.8)">{d.labels[i]}</Txt>
            </View>
          ))}
        </Row>
      </GradientBox>
      <Row gap={10}>
        {[['Trips', String(d.trips)], ['Days rented', String(d.days)], ['Rating', '4.8']].map(([l, v]) => (
          <Card key={l} style={{ flex: 1 }} pad={14} gap={2}>
            <Txt size={20} weight="bold">{v}</Txt>
            <Txt size={12} color={colors.muted}>{l}</Txt>
          </Card>
        ))}
      </Row>
      <Card gap={6}>
        <Row><Txt size={13} color={colors.muted} style={{ flex: 1 }}>Next payout · Mon, 14 Oct</Txt></Row>
        <Txt size={22} weight="bold" color={colors.green}>{rupees(7400)}</Txt>
        <Txt size={12} color={colors.muted}>To HDFC Bank ••4521 · after 20% platform fee</Txt>
      </Card>
      <SectionTitle title="Recent payouts" />
      <ListGroup
        items={[
          { icon: 'arrow-down-left', label: rupees(5760), sub: 'Mon, 7 Oct · HDFC ••4521', right: <Txt size={12} weight="medium" color={colors.green}>Paid</Txt> },
          { icon: 'arrow-down-left', label: rupees(5280), sub: 'Mon, 30 Sep · HDFC ••4521', right: <Txt size={12} weight="medium" color={colors.green}>Paid</Txt> },
        ]}
      />
      <Btn label="Edit payout details" kind="secondary" icon="credit-card" onPress={() => router.push('/host/payout')} />
    </Screen>
  );
}
