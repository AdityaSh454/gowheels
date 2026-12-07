// 05 · Vehicle details
import { useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Divider, EmptyState, Icon, KV, Photo, PriceBar, Row, Screen, Txt } from '../../components/ui';
import { hubById, vehicleById } from '../../data/mock';
import { quote, useApp } from '../../store/AppStore';
import { colors } from '../../theme';
import { rupees } from '../../utils/format';

export default function VehicleDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const v = vehicleById(String(id));
  const { saved, toggleSaved, pickup, dropoff, busy } = useApp();
  const insets = useSafeAreaInsets();
  const [photo, setPhoto] = useState(0);
  const { width } = useWindowDimensions();
  if (!v) return <Screen><EmptyState icon="alert-triangle" title="Vehicle not found" sub="It may have been removed." /></Screen>;
  const gallery: (string | null)[] = v.photos?.length ? v.photos : [null, null, null];

  const q = quote(v, pickup, dropoff);
  const hub = hubById(v.hubId);
  const isSaved = saved.includes(v.id);
  const specs: [React.ComponentProps<typeof Icon>['name'], string][] = [
    ['git-merge', v.transmission],
    ['droplet', v.fuel],
    ['users', `${v.seats} seats`],
    ['activity', `${v.freeKmPerDay} km/day`],
  ];

  return (
    <Screen
      topPad={false}
      contentStyle={{ paddingHorizontal: 0, gap: 0 }}
      footer={<PriceBar price={`${rupees(v.pricePerDay)} /day`} sub={`${rupees(q.rent)} total · ${q.days} day${q.days > 1 ? 's' : ''}`} label={busy.includes(v.id) ? 'Change dates' : 'Book now'} onPress={() => router.push(busy.includes(v.id) ? '/sheet/dates' : `/checkout/${v.id}`)} />}
    >
      <View>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onScroll={(e) => setPhoto(Math.round(e.nativeEvent.contentOffset.x / Math.max(1, e.nativeEvent.layoutMeasurement.width)))} scrollEventThrottle={32}>
          {gallery.map((uri, i) => (
            <Photo key={i} type={v.type} uri={uri} h={320 + insets.top} radius={0} style={{ width: width, maxWidth: '100%' }} />
          ))}
        </ScrollView>
        <Pressable onPress={() => router.back()} style={{ position: 'absolute', left: 16, top: insets.top + 12, backgroundColor: colors.white, borderRadius: 999, padding: 9, boxShadow: '0px 2px 8px rgba(0,0,0,0.08)' }}>
          <Icon name="chevron-left" size={22} />
        </Pressable>
        <Pressable onPress={() => toggleSaved(v.id)} style={{ position: 'absolute', right: 16, top: insets.top + 12, backgroundColor: colors.white, borderRadius: 999, padding: 9 }}>
          <Icon name="heart" filled={isSaved} size={22} color={isSaved ? '#EF4444' : colors.text} />
        </Pressable>
        <View style={{ position: 'absolute', right: 16, bottom: 38, backgroundColor: 'rgba(11,27,63,0.7)', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 }}>
          <Txt size={12} weight="medium" color={colors.white}>{`${Math.min(photo, gallery.length - 1) + 1} / ${gallery.length}`}</Txt>
        </View>
      </View>

      <View style={{ marginTop: -24, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.white, paddingHorizontal: 20, paddingTop: 24, gap: 20 }}>
        <View style={{ gap: 6 }}>
          <Row gap={10}>
            <Txt size={22} weight="bold" style={{ flex: 1 }} lines={2}>{v.name}</Txt>
            <Row gap={4} style={{ backgroundColor: colors.orangeLight, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 }}>
              <Icon name="star-fill" size={12} color={colors.amber} />
              <Txt size={12} weight="semibold">{v.rating ? `${v.rating} · ${v.trips} trips` : 'New'}</Txt>
            </Row>
          </Row>
          <Txt size={13} color={colors.muted}>{`${v.category} · ${v.year} · ${hub.name}`}</Txt>
        </View>
        <Row gap={10}>
          {specs.map(([ic, l]) => (
            <View key={l} style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: 12, borderRadius: 14, backgroundColor: colors.surface }}>
              <Icon name={ic} size={20} color={colors.accent} />
              <Txt size={11} weight="medium" lines={1}>{l}</Txt>
            </View>
          ))}
        </Row>
        <Row gap={12} style={{ paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.soft }}>
          <Avatar initials={v.host ? v.host.split(' ').map((x) => x[0]).join('') : 'GW'} />
          <View style={{ flex: 1 }}>
            <Txt size={14} weight="semibold">{v.host ? `Hosted by ${v.host}` : 'GoWheels fleet'}</Txt>
            <Txt size={12} color={colors.muted}>{v.host ? 'Verified owner' : 'Owned & maintained by GoWheels'}</Txt>
          </View>
          <Icon name="shield" size={20} color={colors.green} />
        </Row>
        <View style={{ gap: 10 }}>
          <Txt size={15} weight="semibold">Good to know</Txt>
          <KV label="Refundable deposit" value={rupees(v.deposit)} size={14} />
          <KV label="Extra km" value={`₹${v.extraKm} / km`} size={14} />
          <KV label="Hourly price" value={`${rupees(v.pricePerHour)} / hour`} size={14} />
          <KV label="Free cancellation" value="Up to 24h before" valueColor={colors.green} size={14} />
          <KV label="Registration" value={v.reg} size={14} />
        </View>
        <View style={{ height: 8 }} />
      </View>
    </Screen>
  );
}
