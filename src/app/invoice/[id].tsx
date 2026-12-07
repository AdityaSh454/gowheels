// B7 · GST invoice
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Badge, Btn, Card, Divider, Footer, GradientBox, Icon, IconButton, KV, Row, Screen, TopBar, Txt } from '../../components/ui';
import { hubById, vehicleById } from '../../data/mock';
import { useApp } from '../../store/AppStore';
import { LogoMark } from '../../components/logo';
import { colors, gradients } from '../../theme';
import { dateTime, dayMonth, rupees, time } from '../../utils/format';

export default function Invoice() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, user } = useApp();
  const b = bookings.find((x) => x.id === id);
  if (!b) return null;
  const v = vehicleById(b.vehicleId)!;
  const half = Math.round(b.taxes / 2);
  return (
    <Screen footer={<Footer><Btn label="Share" kind="secondary" icon="share-2" /><Btn label="Download PDF" icon="download" style={{ flex: 1 }} /></Footer>}>
      <TopBar title="Invoice" right={<IconButton icon="share-2" bg="transparent" size={20} />} />
      <Card gap={12} pad={18}>
        <Row gap={10}>
          <LogoMark size={36} />
          <View style={{ flex: 1 }}>
            <Txt size={15} weight="bold">GoWheels</Txt>
            <Txt size={12} color={colors.muted}>Tax invoice</Txt>
          </View>
          <Badge label={b.status === 'cancelled' ? 'Refunded' : 'Paid'} tone={b.status === 'cancelled' ? 'gray' : 'green'} />
        </Row>
        <Divider />
        <Pair a={['Invoice no.', `INV-${b.bookedAt.getFullYear()}-${b.id.slice(3)}`]} b={['Date', dayMonth(b.bookedAt) + ' ' + b.bookedAt.getFullYear()]} />
        <Pair a={['Billed to', user.name]} b={['Booking', b.id]} />
        <Divider />
        <Txt size={14} weight="semibold">{`${v.name} · ${v.reg}`}</Txt>
        <Txt size={12} color={colors.muted}>{`${dateTime(b.pickup)} → ${dateTime(b.dropoff)} · ${hubById(b.hubId).name}`}</Txt>
        <Divider />
        <KV label="Vehicle rent" value={rupees(b.rent)} size={14} />
        {b.discount > 0 && <KV label={`Coupon ${b.coupon ?? ''}`} value={`– ${rupees(b.discount)}`} valueColor={colors.green} size={14} />}
        <KV label="CGST (9%)" value={rupees(half)} size={14} />
        <KV label="SGST (9%)" value={rupees(b.taxes - half)} size={14} />
        <KV label="Refundable deposit" value={rupees(b.deposit)} size={14} />
        <Divider />
        <KV label="Total paid" value={rupees(b.total)} bold />
      </Card>
      <Txt size={12} color={colors.muted}>{`Paid via ${b.paidVia} · ${dayMonth(b.bookedAt)}, ${time(b.bookedAt)}${b.paymentId ? `\nPayment ID ${b.paymentId}` : ''}\nGSTIN 29ABCDE1234F1Z5 (sample)`}</Txt>
    </Screen>
  );
}

function Pair({ a, b }: { a: [string, string]; b: [string, string] }) {
  return (
    <Row gap={12}>
      {[a, b].map(([l, v]) => (
        <View key={l} style={{ flex: 1 }}>
          <Txt size={12} color={colors.muted}>{l}</Txt>
          <Txt size={14} weight="medium">{v}</Txt>
        </View>
      ))}
    </Row>
  );
}
