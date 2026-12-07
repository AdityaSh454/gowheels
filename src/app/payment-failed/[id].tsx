// B1 · Payment failed
import { router, useLocalSearchParams } from 'expo-router';
import { Btn, Card, EmptyState, KV, Notice, Screen, Spacer } from '../../components/ui';
import { vehicleById } from '../../data/mock';
import { quote, useApp } from '../../store/AppStore';
import { colors, gradients } from '../../theme';
import { rupees } from '../../utils/format';

export default function PaymentFailed() {
  const { id, reason, refunded } = useLocalSearchParams<{ id: string; reason?: string; refunded?: string }>();
  const v = vehicleById(String(id));
  const app = useApp();
  const q = v ? quote(v, app.pickup, app.dropoff, app.coupon) : null;
  return (
    <Screen contentStyle={{ gap: 16, paddingTop: 40 }}>
      <EmptyState
        icon="x"
        grad={gradients.red}
        color={colors.red}
        title={refunded ? 'Booking not possible' : 'Payment failed'}
        sub={refunded ? 'We received your payment but the vehicle got booked by someone else. A full refund has been started (5–7 working days).' : 'Your money is safe. If any amount was debited, it will be refunded automatically in 5–7 working days.'}
      />
      {!!reason && <Notice icon="info" tone={refunded ? 'orange' : 'red'} text={reason} />}
      <Card gap={12}>
        {q && <KV label="Amount" value={rupees(q.total)} size={14} />}
        {v && <KV label="Vehicle" value={v.name} size={14} />}
        <KV label="Method" value={app.payMethod} size={14} />
      </Card>
      <Spacer />
      {refunded ? (
        <Btn label="Choose another vehicle" onPress={() => router.dismissTo('/search')} />
      ) : (
        <Btn label="Try again" icon="refresh-cw" onPress={() => router.back()} />
      )}
      <Btn label="Contact support" kind="text" onPress={() => router.push('/help')} />
    </Screen>
  );
}
