// A3 · Payments & refunds
import { Pressable, View } from 'react-native';
import { Badge, Card, Divider, GradientBox, Row, Screen, Tile, TopBar, Txt } from '../components/ui';
import { transactions } from '../data/mock';
import { useApp } from '../store/AppStore';
import { colors, gradients } from '../theme';
import { dayMonth, rupees } from '../utils/format';

export default function Payments() {
  const { bookings } = useApp();
  const tx = [
    ...bookings.filter((b) => b.status !== 'completed').map((b) => ({ id: b.id, title: `${b.status === 'cancelled' ? 'Refund' : 'Payment'} · ${b.id}`, sub: `${dayMonth(b.bookedAt)} · ${b.paidVia.split(' ·')[0]}`, amount: b.status === 'cancelled' ? b.total : -b.total })),
    ...transactions,
  ];
  const spent = tx.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
  return (
    <Screen contentStyle={{ gap: 14 }}>
      <TopBar title="Payments & refunds" />
      <GradientBox colors={gradients.tint} style={{ borderRadius: 16, padding: 16, flexDirection: 'row' }}>
        {[[rupees(3000), 'Refund in progress'], [rupees(spent), 'Spent this year']].map(([v, l]) => (
          <View key={l} style={{ flex: 1 }}>
            <Txt size={20} weight="bold">{v}</Txt>
            <Txt size={12} color={colors.muted}>{l}</Txt>
          </View>
        ))}
      </GradientBox>
      <Row>
        <Txt size={13} weight="medium" color={colors.muted} style={{ flex: 1 }}>Saved methods</Txt>
        <Pressable><Txt size={13} weight="semibold" color={colors.accent}>+ Add new</Txt></Pressable>
      </Row>
      <Card pad={0} gap={0}>
        <Row gap={12} style={{ padding: 14 }}>
          <Tile icon="smartphone" />
          <Txt size={15} weight="medium" style={{ flex: 1 }}>UPI · rahul@okaxis</Txt>
          <Badge label="Default" tone="blue" />
        </Row>
        <Divider />
        <Row gap={12} style={{ padding: 14 }}>
          <Tile icon="credit-card" />
          <View style={{ flex: 1 }}>
            <Txt size={15} weight="medium">Visa •••• 4821</Txt>
            <Txt size={12} color={colors.muted}>Expires 08/28</Txt>
          </View>
        </Row>
      </Card>
      <Txt size={13} weight="medium" color={colors.muted}>Transactions</Txt>
      <Card pad={0} gap={0}>
        {tx.map((t, i) => {
          const inflow = t.amount > 0;
          return (
            <View key={t.id + i}>
              {i > 0 && <Divider />}
              <Row gap={12} style={{ paddingVertical: 12, paddingHorizontal: 16 }}>
                <Tile icon={inflow ? 'arrow-down' : 'arrow-up'} size={36} iconSize={18} radius={10} grad={inflow ? gradients.green : ['#F5F6F8', '#F5F6F8']} color={inflow ? colors.green : colors.muted} />
                <View style={{ flex: 1 }}>
                  <Txt size={14} weight="medium">{t.title}</Txt>
                  <Txt size={12} color={colors.muted}>{t.sub}</Txt>
                </View>
                <Txt size={14} weight="semibold" color={inflow ? colors.green : colors.text}>{inflow ? `+ ${rupees(t.amount)}` : rupees(t.amount)}</Txt>
              </Row>
            </View>
          );
        })}
      </Card>
    </Screen>
  );
}
