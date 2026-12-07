import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Vehicle } from '../data/mock';
import { colors } from '../theme';
import { rupees } from '../utils/format';
import { Badge, Card, Icon, Photo, Row, Txt } from './ui';

/** List row used on search results. */
export function VehicleRow({ v, last }: { v: Vehicle; last?: boolean }) {
  return (
    <Pressable onPress={() => router.push(`/vehicle/${v.id}`)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.line, opacity: pressed ? 0.8 : 1 })}>
      <Photo type={v.type} uri={v.photos?.[0]} w={104} h={78} />
      <View style={{ flex: 1, gap: 3 }}>
        <Txt size={16} weight="semibold">{v.name}</Txt>
        <Txt size={13} color={colors.muted}>{`${v.transmission} · ${v.fuel} · ${v.seats} seats`}</Txt>
        <Row style={{ paddingTop: 4 }}>
          <Txt size={16} weight="bold">{rupees(v.pricePerDay)}</Txt>
          <Txt size={13} color={colors.muted} style={{ flex: 1 }}>/day</Txt>
          <Icon name="star-fill" size={13} color={colors.amber} />
          <Txt size={13} weight="medium">{v.rating ? v.rating.toFixed(1) : 'New'}</Txt>
        </Row>
        {!!v.tag && <Badge label={v.tag} tone={v.tag === '1 left' ? 'orange' : v.tag === 'Popular' ? 'blue' : 'green'} />}
      </View>
    </Pressable>
  );
}

/** Grid card used on Saved. */
export function VehicleCard({ v, saved, onToggleSave }: { v: Vehicle; saved?: boolean; onToggleSave?: () => void }) {
  return (
    <Card pad={10} gap={8} style={{ flex: 1 }} onPress={() => router.push(`/vehicle/${v.id}`)}>
      <Photo type={v.type} uri={v.photos?.[0]} h={104}>
        <Pressable onPress={onToggleSave} style={{ position: 'absolute', top: 8, right: 8, backgroundColor: colors.white, borderRadius: 999, padding: 6 }}>
          <Icon name="heart" filled={saved} size={14} color={saved ? '#EF4444' : colors.muted} />
        </Pressable>
      </Photo>
      <View style={{ paddingHorizontal: 4, gap: 2 }}>
        <Txt size={14} weight="semibold" lines={1}>{v.name}</Txt>
        <Txt size={12} color={colors.muted} lines={1}>{`${v.transmission} · ${v.fuel}`}</Txt>
      </View>
      <Row style={{ paddingHorizontal: 4 }} gap={4}>
        <Txt size={15} weight="bold">{rupees(v.pricePerDay)}</Txt>
        <Txt size={11} color={colors.muted} style={{ flex: 1 }}>/day</Txt>
        <Icon name="star-fill" size={12} color={colors.amber} />
        <Txt size={12} weight="medium">{v.rating ? v.rating.toFixed(1) : 'New'}</Txt>
      </Row>
    </Card>
  );
}
