// B2 · Trip details
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Badge, Btn, Card, Divider, Footer, GradientBox, Icon, IconButton, KV, Photo, Row, Screen, Tile, TopBar, Txt } from '../../components/ui';
import { hubById, vehicleById } from '../../data/mock';
import { useApp } from '../../store/AppStore';
import { colors, gradients } from '../../theme';
import { dateTime, rupees, untilText } from '../../utils/format';
import { statusLabel } from '../../utils/status';

export default function TripDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const b = useApp().bookings.find((x) => x.id === id);
  if (!b) return null;
  const v = vehicleById(b.vehicleId)!;
  const hub = hubById(b.hubId);
  const [label, tone] = statusLabel[b.status];
  const upcoming = b.status === 'confirmed';

  return (
    <Screen
      footer={
        upcoming ? (
          <Footer>
            <Btn label="Cancel" kind="outlineRed" onPress={() => router.push(`/cancel/${b.id}`)} />
            <Btn label="Extend trip" icon="plus" style={{ flex: 1 }} onPress={() => router.push(`/sheet/extend/${b.id}`)} />
          </Footer>
        ) : undefined
      }
    >
      <TopBar title="Trip details" sub={b.id} right={<IconButton icon="help-circle" bg="transparent" onPress={() => router.push('/help')} />} />
      <GradientBox colors={gradients.tint} style={{ borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Badge label={label} tone={tone} />
          <Txt size={18} weight="semibold">{upcoming ? `Pickup in ${untilText(b.pickup)}` : b.status === 'cancelled' ? 'Booking cancelled' : 'Trip completed'}</Txt>
          <Txt size={13} color={colors.muted}>{dateTime(b.pickup)}</Txt>
        </View>
        <Tile icon={upcoming ? 'calendar' : b.status === 'cancelled' ? 'x' : 'check'} size={48} iconSize={24} grad={gradients.primary} color={colors.white} radius={14} />
      </GradientBox>

      <Card onPress={() => router.push(`/vehicle/${v.id}`)}>
        <Row gap={12}>
          <Photo type={v.type} uri={v.photos?.[0]} w={72} h={56} />
          <View style={{ flex: 1 }}>
            <Txt size={16} weight="semibold">{v.name}</Txt>
            <Txt size={13} color={colors.muted}>{`${v.host ? `Hosted by ${v.host}` : 'GoWheels fleet'} · ${v.reg}`}</Txt>
          </View>
          <Icon name="chevron-right" size={18} color={colors.light} />
        </Row>
      </Card>

      <Card gap={14}>
        <Row gap={8}>
          <View style={{ flex: 1 }}>
            <Txt size={12} weight="medium" color={colors.muted}>Pickup</Txt>
            <Txt size={15} weight="semibold">{dateTime(b.pickup).split(' · ')[0]}</Txt>
            <Txt size={13} color={colors.muted}>{dateTime(b.pickup).split(' · ')[1]}</Txt>
          </View>
          <Icon name="arrow-right" size={20} color={colors.light} />
          <View style={{ flex: 1, alignItems: 'flex-end' }}>
            <Txt size={12} weight="medium" color={colors.muted}>Return</Txt>
            <Txt size={15} weight="semibold">{dateTime(b.dropoff).split(' · ')[0]}</Txt>
            <Txt size={13} color={colors.muted}>{dateTime(b.dropoff).split(' · ')[1]}</Txt>
          </View>
        </Row>
        <Divider />
        <Row gap={10}>
          <Icon name="map-pin" size={20} color={colors.muted} />
          <View style={{ flex: 1 }}>
            <Txt size={15} weight="medium">{hub.name}</Txt>
            <Txt size={13} color={colors.muted}>{`${hub.area} · ${hub.timings}`}</Txt>
          </View>
        </Row>
        {upcoming && (
          <Row gap={10}>
            <Btn label="Pickup pass" kind="ghost" icon="maximize" small style={{ flex: 1 }} onPress={() => router.push(`/pickup/${b.id}`)} />
            <Btn label="Call hub" kind="ghost" icon="phone" small style={{ flex: 1 }} />
          </Row>
        )}
      </Card>

      <Card gap={10}>
        <KV label="Total paid" value={rupees(b.total)} size={14} />
        <KV label="Refundable deposit" value={rupees(b.deposit)} size={14} />
        <KV label="Paid via" value={b.paidVia} size={14} />
        {!!b.paymentId && <KV label="Payment ID" value={b.paymentId} size={14} />}
        <Pressable onPress={() => router.push(`/invoice/${b.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="download" size={16} color={colors.accent} />
          <Txt size={14} weight="semibold" color={colors.accent}>Download invoice</Txt>
        </Pressable>
      </Card>
      {b.status === 'completed' && !b.rated && <Btn label="Rate your trip" kind="ghost" icon="star" onPress={() => router.push(`/rate/${b.id}`)} />}
    </Screen>
  );
}
