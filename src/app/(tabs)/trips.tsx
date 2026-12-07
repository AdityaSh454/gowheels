// 08 · Trips (with E1 empty state)
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Badge, Btn, Card, Divider, EmptyState, Icon, Photo, Row, Screen, Txt } from '../../components/ui';
import { hubById, vehicleById } from '../../data/mock';
import { Booking, useApp } from '../../store/AppStore';
import { statusLabel } from '../../utils/status';
import { colors } from '../../theme';
import { dateTime, dayMonth } from '../../utils/format';

export default function Trips() {
  const { bookings, refresh } = useApp();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useFocusEffect(useCallback(() => { refresh(); }, []));
  const [tab, setTab] = useState<'Upcoming' | 'Past'>('Upcoming');
  const list = bookings.filter((b) => (tab === 'Upcoming' ? b.status === 'confirmed' || b.status === 'ongoing' : b.status === 'completed' || b.status === 'cancelled'));

  return (
    <Screen contentStyle={{ gap: 20, paddingTop: 12 }}>
      <Txt size={28} weight="bold">Trips</Txt>
      <Row gap={24} style={{ borderBottomWidth: 1, borderBottomColor: colors.line }}>
        {(['Upcoming', 'Past'] as const).map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={{ paddingBottom: 10, borderBottomWidth: 2, borderBottomColor: t === tab ? colors.text : 'transparent', marginBottom: -1 }}>
            <Txt size={15} weight={t === tab ? 'semibold' : 'medium'} color={t === tab ? colors.text : colors.muted}>{t}</Txt>
          </Pressable>
        ))}
      </Row>
      {list.length === 0 ? (
        <EmptyState icon="calendar" title={tab === 'Upcoming' ? 'No trips yet' : 'No past trips'} sub="Book your first car or bike in under two minutes.">
          <Btn label="Find a vehicle" icon="search" onPress={() => router.navigate('/home')} style={{ alignSelf: 'stretch' }} />
        </EmptyState>
      ) : (
        list.map((b) => <TripCard key={b.id} b={b} />)
      )}
    </Screen>
  );
}

function TripCard({ b }: { b: Booking }) {
  const v = vehicleById(b.vehicleId)!;
  const [label, tone] = statusLabel[b.status];
  const upcoming = b.status === 'confirmed' || b.status === 'ongoing';
  return (
    <Card gap={14}>
      <Pressable onPress={() => router.push(`/trip/${b.id}`)}>
        <Row gap={14}>
          <Photo type={v.type} uri={v.photos?.[0]} w={72} h={56} />
          <View style={{ flex: 1, gap: 4 }}>
            <Txt size={16} weight="semibold">{v.name}</Txt>
            <Badge label={label} tone={tone} />
          </View>
          <Icon name="chevron-right" size={18} color={colors.light} />
        </Row>
      </Pressable>
      <Divider />
      <Row gap={10}>
        <Icon name="calendar" size={18} color={colors.muted} />
        <Txt size={14} style={{ flex: 1 }}>{upcoming ? `${dateTime(b.pickup)} → ${dateTime(b.dropoff)}` : `${dayMonth(b.pickup)} – ${dayMonth(b.dropoff)}`}</Txt>
      </Row>
      <Row gap={10}>
        <Icon name="map-pin" size={18} color={colors.muted} />
        <Txt size={14}>{hubById(b.hubId).name}</Txt>
      </Row>
      <Row gap={10}>
        {upcoming ? (
          <>
            <Btn label="Manage" kind="secondary" small style={{ flex: 1 }} onPress={() => router.push(`/trip/${b.id}`)} />
            <Btn label="Pickup pass" kind="secondary" small style={{ flex: 1 }} onPress={() => router.push(`/pickup/${b.id}`)} />
          </>
        ) : (
          <>
            <Btn label="Invoice" kind="secondary" small style={{ flex: 1 }} onPress={() => router.push(`/invoice/${b.id}`)} />
            {b.status === 'completed' && !b.rated && <Btn label="Rate trip" kind="ghost" small style={{ flex: 1 }} onPress={() => router.push(`/rate/${b.id}`)} />}
          </>
        )}
      </Row>
    </Card>
  );
}
