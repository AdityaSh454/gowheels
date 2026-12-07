// 07 · Booking confirmed
import { router, useLocalSearchParams } from 'expo-router';
import { Btn, Card, EmptyState, KV, Screen, Spacer } from '../../components/ui';
import { hubById, vehicleById } from '../../data/mock';
import { useApp } from '../../store/AppStore';
import { colors, gradients } from '../../theme';
import { dateTime, rupees } from '../../utils/format';

export default function Confirmed() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const b = useApp().bookings.find((x) => x.id === id);
  if (!b) return null;
  const v = vehicleById(b.vehicleId)!;
  return (
    <Screen contentStyle={{ gap: 16, paddingTop: 48, paddingBottom: 32 }}>
      <EmptyState icon="check" grad={gradients.green} color={colors.green} title="Booking confirmed" sub="We’ve sent the details to your phone. Show your original driving licence at pickup." />
      <Card gap={12}>
        <KV label="Booking ID" value={b.id} size={14} />
        <KV label="Vehicle" value={v.name} size={14} />
        <KV label="Pickup" value={dateTime(b.pickup)} size={14} />
        <KV label="Return" value={dateTime(b.dropoff)} size={14} />
        <KV label="Location" value={hubById(b.hubId).name} size={14} />
        <KV label="Paid" value={rupees(b.total)} size={14} />
      </Card>
      <Spacer />
      <Btn label="View trip" onPress={() => router.replace(`/trip/${b.id}`)} />
      <Btn label="Back to home" kind="secondary" onPress={() => router.replace('/home')} />
    </Screen>
  );
}
