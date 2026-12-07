// B4 · Extend trip (bottom sheet)
import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Badge, Btn, Chip, Divider, GradientBox, Icon, KV, Row, Sheet, Txt } from '../../../components/ui';
import { vehicleById } from '../../../data/mock';
import { useApp } from '../../../store/AppStore';
import { colors, gradients } from '../../../theme';
import { dateTime, rupees } from '../../../utils/format';

const OPTIONS = [
  { label: '+6 hours', hours: 6 },
  { label: '+1 day', hours: 24 },
  { label: '+2 days', hours: 48 },
];

export default function ExtendSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, updateBooking } = useApp();
  const b = bookings.find((x) => x.id === id);
  const [opt, setOpt] = useState(1);
  const [err, setErr] = useState('');
  if (!b) return null;
  const v = vehicleById(b.vehicleId)!;
  const hours = OPTIONS[opt].hours;
  const newReturn = new Date(b.dropoff.getTime() + hours * 3600000);
  const extra = hours >= 24 ? v.pricePerDay * (hours / 24) : v.pricePerHour * hours;
  const taxes = Math.round(extra * 0.18);
  const total = extra + taxes;
  return (
    <Sheet title="Extend trip">
      <KV label="Current return" value={dateTime(b.dropoff)} size={14} />
      <Txt size={13} weight="medium" color={colors.muted}>Extend by</Txt>
      <Row gap={8}>{OPTIONS.map((o, i) => <Chip key={o.label} label={o.label} on={i === opt} onPress={() => setOpt(i)} />)}</Row>
      <GradientBox colors={gradients.tint} style={{ borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Txt size={12} weight="medium" color={colors.muted}>New return</Txt>
          <Txt size={16} weight="semibold">{dateTime(newReturn)}</Txt>
        </View>
        <Badge label="Available" tone="green" />
      </GradientBox>
      <View style={{ gap: 10 }}>
        <KV label={`Extra rent (${OPTIONS[opt].label.replace('+', '')})`} value={rupees(extra)} size={14} />
        <KV label="Taxes & fees" value={rupees(taxes)} size={14} />
        <Divider />
        <KV label="Total to pay" value={rupees(total)} bold />
      </View>
      <Row gap={10}>
        <Icon name="info" size={18} color={colors.muted} />
        <Txt size={13} color={colors.muted} style={{ flex: 1 }}>Deposit stays the same. Late return without extending is charged ₹300/hour.</Txt>
      </Row>
      <Btn
        label={`Pay ${rupees(total)} & extend`}
        onPress={async () => {
          try {
            await updateBooking(b.id, { dropoff: newReturn, total: b.total + total, rent: b.rent + extra, taxes: b.taxes + taxes });
            router.back();
          } catch {
            setErr('Can’t extend — someone has booked this vehicle right after your trip.');
          }
        }}
      />
      {!!err && <Txt size={13} color={colors.red} center>{err}</Txt>}
    </Sheet>
  );
}
