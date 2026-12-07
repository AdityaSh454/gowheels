// 04 · Search results (+ S7 no results)
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, Divider, EmptyState, Icon, IconButton, ListGroup, Pill, Screen, TopBar, Txt } from '../components/ui';
import { VehicleRow } from '../components/vehicle';
import { hubById, hubs, vehicles } from '../data/mock';
import { useApp } from '../store/AppStore';
import { colors } from '../theme';
import { dayMonth, diffDays } from '../utils/format';

export default function Search() {
  const { hubId, setHubId, vehicleType, pickup, dropoff, filters, busy } = useApp();
  const [cat, setCat] = useState('All');
  const hub = hubById(hubId);
  const days = diffDays(pickup, dropoff);

  const free = vehicles.filter((v) => v.active !== false && !busy.includes(v.id));
  const base = free.filter((v) => v.type === vehicleType && v.hubId === hubId);
  const cats = ['All', ...Array.from(new Set(vehicles.filter((v) => v.type === vehicleType).map((v) => v.category)))];
  const list = useMemo(
    () =>
      base
        .filter((v) => cat === 'All' || v.category === cat)
        .filter((v) => !filters.types.length || filters.types.includes(v.category))
        .filter((v) => filters.transmission === 'Any' || v.transmission === filters.transmission)
        .filter((v) => !filters.fuel.length || filters.fuel.includes(v.fuel))
        .filter((v) => filters.seats === 'Any' || v.seats >= Number(filters.seats.replace('+', '')))
        .filter((v) => !filters.topRated || v.rating >= 4.5)
        .filter((v) => v.pricePerDay >= filters.minPrice && v.pricePerDay <= filters.maxPrice)
        .sort((a, b) => a.pricePerDay - b.pricePerDay),
    [base, cat, filters],
  );
  const nearby = hubs.filter((h) => h.id !== hubId && free.some((v) => v.hubId === h.id && v.type === vehicleType));

  return (
    <Screen contentStyle={{ gap: 8 }}>
      <TopBar title={hub.name} sub={`${dayMonth(pickup)} – ${dayMonth(dropoff)} · ${days} day${days > 1 ? 's' : ''}`} right={<IconButton icon="sliders" size={20} bg="transparent" onPress={() => router.push('/sheet/filters')} />} />
      {base.length === 0 ? (
        <View style={{ gap: 16 }}>
          <EmptyState icon="search" title="No vehicles available" sub="All vehicles at this hub are booked for your dates. Try other dates or a nearby hub." />
          <Btn label="Change dates" onPress={() => router.push('/sheet/dates')} />
          <Btn label="Search all hubs" kind="secondary" onPress={() => router.push('/sheet/location')} />
          <Txt size={15} weight="semibold" style={{ paddingTop: 12 }}>Nearby hubs with vehicles</Txt>
          <ListGroup
            items={nearby.map((h) => ({
              icon: 'map-pin' as const,
              tile: true,
              label: h.name,
              sub: `${h.area} · ${free.filter((v) => v.hubId === h.id && v.type === vehicleType).length} available`,
              onPress: () => setHubId(h.id),
            }))}
          />
        </View>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 6 }} style={{ marginHorizontal: -20, paddingHorizontal: 20, flexGrow: 0 }}>
            {cats.map((c) => <Pill key={c} label={c} on={c === cat} onPress={() => setCat(c)} />)}
            <View style={{ width: 32 }} />
          </ScrollView>
          <Txt size={13} weight="medium" color={colors.muted} style={{ paddingTop: 4 }}>{`${list.length} available · lowest price first`}</Txt>
          {list.length === 0 ? (
            <Card style={{ marginTop: 12 }}>
              <Txt size={15} weight="semibold">No matches for these filters</Txt>
              <Txt size={13} color={colors.muted}>Try removing a filter or choosing “All”.</Txt>
              <Divider />
              <Btn label="Edit filters" kind="ghost" small icon="sliders" onPress={() => router.push('/sheet/filters')} />
            </Card>
          ) : (
            list.map((v, i) => <VehicleRow key={v.id} v={v} last={i === list.length - 1} />)
          )}
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', paddingTop: 8 }}>
            <Icon name="shield" size={14} color={colors.muted} />
            <Txt size={12} color={colors.muted}>All trips include insurance and 24×7 roadside help</Txt>
          </View>
        </>
      )}
    </Screen>
  );
}
