// B5 · Cancel booking
import { useState } from 'react';
import { Alert, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Btn, Card, Divider, Field, Footer, KV, Notice, Radio, Screen, TopBar, Txt } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { colors } from '../../theme';
import { rupees } from '../../utils/format';

const REASONS = ['Change of plans', 'Found a better price', 'Booked by mistake', 'Other reason'];

export default function Cancel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, updateBooking } = useApp();
  const b = bookings.find((x) => x.id === id);
  const [reason, setReason] = useState(0);
  const [note, setNote] = useState('');
  if (!b) return null;
  const hoursLeft = (b.pickup.getTime() - Date.now()) / 3600000;
  const fee = hoursLeft > 24 ? 0 : hoursLeft > 6 ? Math.round((b.total - b.deposit) * 0.5) : b.total - b.deposit;
  const refund = b.total - fee;
  return (
    <Screen
      footer={
        <Footer>
          <Btn label="Keep booking" kind="secondary" onPress={() => router.back()} />
          <Btn
            label="Cancel booking"
            kind="danger"
            style={{ flex: 1 }}
            onPress={async () => {
              try {
                await updateBooking(b.id, { status: 'cancelled', refund, cancelReason: [REASONS[reason], note.trim()].filter(Boolean).join(' · ') });
                router.dismissTo('/trips');
              } catch (e) {
                Alert.alert('Could not cancel', (e as Error).message);
              }
            }}
          />
        </Footer>
      }
    >
      <TopBar title="Cancel booking" sub={b.id} />
      {fee === 0 ? (
        <Notice icon="shield" tone="green" text="Free cancellation · you’ll get a full refund" />
      ) : (
        <Notice icon="alert-circle" tone="orange" text="Pickup is close — a cancellation fee applies" />
      )}
      <Txt size={16} weight="semibold">Why are you cancelling?</Txt>
      <Card pad={0} gap={0}>
        {REASONS.map((r, i) => (
          <Pressable key={r} onPress={() => setReason(i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 16, borderTopWidth: i ? 1 : 0, borderTopColor: colors.line }}>
            <Radio on={reason === i} />
            <Txt size={15}>{r}</Txt>
          </Pressable>
        ))}
      </Card>
      <Field placeholder="Tell us more (optional)" value={note} onChangeText={setNote} multiline height={72} />
      <Card gap={10}>
        <KV label="Amount paid" value={rupees(b.total)} size={14} />
        <KV label="Cancellation fee" value={rupees(fee)} size={14} />
        <Divider />
        <KV label="Refund" value={rupees(refund)} bold valueColor={colors.green} />
        <Txt size={12} color={colors.muted}>To your original payment method in 3–5 working days</Txt>
      </Card>
    </Screen>
  );
}
