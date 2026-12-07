// A1 · Notifications
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Row, Screen, Tile, TopBar, Txt } from '../components/ui';
import { useApp } from '../store/AppStore';
import { colors, gradients } from '../theme';
import { cardShadow } from '../components/ui';
import type { IconName } from '../components/ui';

type Note = { icon: IconName; grad: readonly [string, string, ...string[]]; color: string; title: string; body: string; time: string; go: string };

export default function Notifications() {
  const { bookings, unread, setUnread } = useApp();
  const next = bookings.find((b) => b.status === 'confirmed');
  useEffect(() => () => setUnread(0), [setUnread]);
  const today: Note[] = [
    { icon: 'calendar' as const, grad: gradients.tint, color: colors.ink, title: 'Upcoming pickup', body: next ? `${next.id} · carry your original driving licence.` : 'No upcoming trips.', time: '2h', go: next ? `/pickup/${next.id}` : '/trips' },
    { icon: 'tag' as const, grad: gradients.amber, color: colors.orange, title: 'Weekend offer: 10% off', body: 'Use WEEKEND10 on pickups from Friday to Sunday.', time: '5h', go: '/offers' },
  ];
  const earlier: Note[] = [
    { icon: 'check' as const, grad: gradients.green, color: colors.green, title: 'Booking confirmed', body: 'GW-10482 · Hyundai Creta', time: 'Yesterday', go: '/trip/GW-10482' },
    { icon: 'credit-card' as const, grad: gradients.green, color: colors.green, title: 'Refund processed', body: '₹3,000 deposit for GW-10390 sent to your UPI.', time: '6 days', go: '/payments' },
    { icon: 'shield' as const, grad: gradients.tint, color: colors.ink, title: 'Documents uploaded', body: 'Your licence is saved for future trips.', time: '1 wk', go: '/documents' },
  ];
  const Item = ({ n, isNew }: { n: Note; isNew: boolean }) => (
    <Pressable onPress={() => router.push(n.go as never)} style={[{ flexDirection: 'row', gap: 12, padding: 14, borderRadius: 16 }, isNew && { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.soft, ...cardShadow }]}>
      <Tile icon={n.icon} grad={n.grad} color={n.color} />
      <View style={{ flex: 1, gap: 2 }}>
        <Row>
          <Txt size={15} weight="semibold" style={{ flex: 1 }}>{n.title}</Txt>
          <Txt size={12} color={colors.light}>{n.time}</Txt>
          {isNew && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent }} />}
        </Row>
        <Txt size={13} color={colors.muted}>{n.body}</Txt>
      </View>
    </Pressable>
  );
  return (
    <Screen contentStyle={{ gap: 10 }}>
      <TopBar title="Notifications" right={<Pressable onPress={() => setUnread(0)}><Txt size={14} weight="semibold" color={colors.accent}>Read all</Txt></Pressable>} />
      <Txt size={13} weight="medium" color={colors.muted}>Today</Txt>
      {today.map((n, i) => <Item key={n.title} n={n} isNew={i < unread} />)}
      <Txt size={13} weight="medium" color={colors.muted} style={{ paddingTop: 8 }}>Earlier</Txt>
      {earlier.map((n) => <Item key={n.title} n={n} isNew={false} />)}
    </Screen>
  );
}
