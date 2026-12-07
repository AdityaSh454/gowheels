// 03 · Home (Brand v2) — logo, greeting, search card, popular vehicles, host banner.
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, Icon, IconName, Photo, Row, Screen, Segmented, Skeleton, Txt } from '../../components/ui';
import { Logo } from '../../components/logo';
import { hubById, vehicles } from '../../data/mock';
import { useApp } from '../../store/AppStore';
import { colors } from '../../theme';
import { dayMonth, rupees } from '../../utils/format';

let firstLoad = true;
const shortTime = (d: Date) => {
  const h = d.getHours() % 12 || 12;
  const m = d.getMinutes();
  return `${h}${m ? ':' + String(m).padStart(2, '0') : ''} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
};

function Field({ icon, label, value, onPress, flex }: { icon: IconName; label: string; value: string; onPress: () => void; flex?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: pressed ? colors.surface : colors.white }, flex && { flex: 1 }]}>
      <Icon name={icon} size={18} color={colors.accent} />
      <View style={{ flex: 1 }}>
        <Txt size={11} weight="medium" color={colors.muted}>{label}</Txt>
        <Txt size={14} weight="semibold" lines={1}>{value}</Txt>
      </View>
    </Pressable>
  );
}

export default function Home() {
  const { user, hubId, vehicleType, setVehicleType, pickup, dropoff, unread, busy, catalogVersion } = useApp();
  const [loading, setLoading] = useState(firstLoad);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => { firstLoad = false; setLoading(false); }, 600);
    return () => clearTimeout(t);
  }, [loading]);

  const popular = useMemo(
    () => vehicles.filter((v) => v.type === vehicleType && v.active !== false && !busy.includes(v.id)).sort((a, b) => b.rating - a.rating || b.trips - a.trips).slice(0, 6),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vehicleType, busy, catalogVersion],
  );

  if (loading) return <HomeSkeleton />;
  const first = user.name.split(' ')[0];
  const initial = (user.name.trim()[0] || 'U').toUpperCase();

  return (
    <Screen contentStyle={{ gap: 22, paddingTop: 8, paddingHorizontal: 20 }}>
      <Row gap={10}>
        <View style={{ flex: 1 }}><Logo size={32} /></View>
        <Pressable onPress={() => router.push('/notifications')} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="bell" size={18} />
          {unread > 0 && <View style={{ position: 'absolute', top: 9, right: 10, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.red }} />}
        </Pressable>
        <Pressable onPress={() => router.navigate('/profile')} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center' }}>
          <Txt size={15} weight="semibold" color={colors.accent}>{initial}</Txt>
        </Pressable>
      </Row>

      <View>
        <Txt size={14} color={colors.muted}>{first ? `Hi ${first},` : 'Hi there,'}</Txt>
        <Txt size={26} weight="bold">Where to next?</Txt>
      </View>

      <Card pad={16} gap={14} style={{ borderRadius: 20, borderWidth: 0 }}>
        <Segmented options={['Car', 'Bike'] as const} value={vehicleType === 'car' ? 'Car' : 'Bike'} onChange={(v) => setVehicleType(v === 'Car' ? 'car' : 'bike')} icons={{ Car: 'car', Bike: 'bike' }} />
        <Field icon="map-pin" label="Pickup hub" value={hubById(hubId).name} onPress={() => router.push('/sheet/location')} />
        <Row gap={10}>
          <Field flex icon="calendar" label="Pickup" value={`${dayMonth(pickup)} · ${shortTime(pickup)}`} onPress={() => router.push('/sheet/dates')} />
          <Field flex icon="calendar" label="Return" value={`${dayMonth(dropoff)} · ${shortTime(dropoff)}`} onPress={() => router.push('/sheet/dates')} />
        </Row>
        <Btn label="Search vehicles" onPress={() => router.push('/search')} />
      </Card>

      {popular.length > 0 && (
        <View style={{ gap: 12 }}>
          <Row>
            <Txt size={17} weight="semibold" style={{ flex: 1 }}>Popular near you</Txt>
            <Btn kind="text" size="sm" label="See all" onPress={() => router.push('/search')} />
          </Row>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 20 }} style={{ marginHorizontal: -20, paddingHorizontal: 20 }}>
            {popular.map((v) => (
              <Pressable key={v.id} onPress={() => router.push(`/vehicle/${v.id}`)} style={({ pressed }) => ({ width: 196, padding: 10, gap: 10, borderRadius: 18, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.soft, opacity: pressed ? 0.9 : 1 })}>
                <Photo type={v.type} uri={v.photos?.[0]} h={108} radius={12} />
                <View style={{ paddingHorizontal: 4, gap: 2 }}>
                  <Txt size={14} weight="semibold" lines={1}>{v.name}</Txt>
                  <Txt size={12} color={colors.muted} lines={1}>{`${v.category} · ${v.transmission}`}</Txt>
                </View>
                <Row gap={4} style={{ paddingHorizontal: 4 }}>
                  <Txt size={15} weight="bold">{rupees(v.pricePerDay)}</Txt>
                  <Txt size={12} color={colors.muted} style={{ flex: 1 }}>/day</Txt>
                  <Icon name="star-fill" size={12} color={colors.amber} />
                  <Txt size={12} weight="semibold">{v.rating ? v.rating.toFixed(1) : 'New'}</Txt>
                </Row>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      <Pressable onPress={() => router.push('/host/new/details')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, backgroundColor: colors.navy }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={15} weight="semibold" color={colors.white}>Own a car or bike?</Txt>
          <Txt size={12} color="#AFC0EE">List it and earn when you’re not using it</Txt>
        </View>
        <View style={{ height: 32, paddingHorizontal: 12, borderRadius: 8, backgroundColor: colors.accentLight, justifyContent: 'center' }}>
          <Txt size={13} weight="semibold" color={colors.accent}>List vehicle</Txt>
        </View>
      </Pressable>
    </Screen>
  );
}

// E4 · Home – loading skeleton
function HomeSkeleton() {
  return (
    <Screen scroll={false} contentStyle={{ gap: 22, paddingTop: 8, paddingHorizontal: 20 }}>
      <Row gap={10}>
        <Skeleton w={130} h={32} r={10} />
        <View style={{ flex: 1 }} />
        <Skeleton w={40} h={40} r={20} />
        <Skeleton w={40} h={40} r={20} />
      </Row>
      <View style={{ gap: 8 }}>
        <Skeleton w={80} h={12} />
        <Skeleton w={200} h={26} />
      </View>
      <Card gap={14} style={{ borderRadius: 20 }}>
        <Skeleton h={40} r={12} />
        <Skeleton h={56} r={12} />
        <Row gap={10}><Skeleton w={'48%'} h={56} r={12} /><Skeleton w={'48%'} h={56} r={12} /></Row>
        <Skeleton h={48} r={12} />
      </Card>
      <Row gap={12}><Skeleton w={196} h={190} r={18} /><Skeleton w={196} h={190} r={18} /></Row>
    </Screen>
  );
}
