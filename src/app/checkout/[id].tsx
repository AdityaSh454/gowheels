// 06 · Review & pay
import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Card, Divider, Field, Icon, KV, Notice, Photo, PriceBar, Radio, Row, Screen, TopBar, Txt } from '../../components/ui';
import { coupons, hubById, vehicleById } from '../../data/mock';
import { quote, useApp } from '../../store/AppStore';
import { colors } from '../../theme';
import { dateTime, rupees } from '../../utils/format';

const METHODS = ['UPI', 'Debit / Credit card', 'Netbanking'];

export default function Checkout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const v = vehicleById(String(id))!;
  const app = useApp();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [paying, setPaying] = useState(false);
  const q = quote(v, app.pickup, app.dropoff, app.coupon);
  const docsOk = app.docs.dlFront && app.docs.dlBack && app.docs.idProof;

  const apply = () => {
    const c = coupons.find((x) => x.code === code.trim().toUpperCase());
    if (!c) return setErr('This code is not valid');
    if (!quote(v, app.pickup, app.dropoff, c.code).couponValid) return setErr('This code doesn’t apply to this booking');
    app.setCoupon(c.code);
    setErr('');
    setCode('');
  };

  const [payErr, setPayErr] = useState('');
  const busy = app.busy.includes(v.id);
  const pay = async () => {
    if (paying) return;
    setPayErr('');
    if (busy) return setPayErr('This vehicle is already booked for these dates. Please change dates.');
    setPaying(true);
    try {
      // Real payment (Razorpay) when it is set up on the server
      const mode = await app.startPayment(v.id);
      if (mode === 'ready') return router.push('/razorpay');
      // Payments not set up yet → demo: Netbanking shows the "payment failed" screen, other methods book directly
      await new Promise((r) => setTimeout(r, 500));
      if (app.payMethod === 'Netbanking') return router.push(`/payment-failed/${v.id}`);
      const b = await app.createBooking(v.id);
      router.replace(`/confirmed/${b.id}`);
    } catch (e) {
      setPayErr((e as Error).message);
    } finally {
      setPaying(false);
    }
  };

  return (
    <Screen footer={<PriceBar price={rupees(q.total)} sub={`incl. ${rupees(q.deposit)} deposit`} label={paying ? 'Please wait…' : `Pay ${rupees(q.total)}`} onPress={pay} />}>
      <TopBar title="Review & pay" />
      <Row gap={14}>
        <Photo type={v.type} uri={v.photos?.[0]} w={80} h={60} />
        <View style={{ flex: 1 }}>
          <Txt size={16} weight="semibold">{v.name}</Txt>
          <Txt size={13} color={colors.muted}>{hubById(v.hubId).name}</Txt>
        </View>
      </Row>
      <Card gap={10} onPress={() => router.push('/sheet/dates')}>
        <Row>
          <View style={{ flex: 1 }}>
            <Txt size={12} weight="medium" color={colors.muted}>Pickup</Txt>
            <Txt size={14} weight="semibold">{dateTime(app.pickup)}</Txt>
          </View>
          <Icon name="edit-2" size={16} color={colors.accent} />
        </Row>
        <View>
          <Txt size={12} weight="medium" color={colors.muted}>Return</Txt>
          <Txt size={14} weight="semibold">{dateTime(app.dropoff)}</Txt>
        </View>
      </Card>

      {!!payErr && <Notice icon="alert-circle" tone="red" text={payErr} />}
      {busy && !payErr && <Notice icon="alert-circle" tone="red" text="Already booked for these dates — tap the dates above to change them" />}

      {docsOk ? (
        <Notice icon="shield" tone="green" text="Documents uploaded · carry your original licence at pickup" />
      ) : (
        <Pressable onPress={() => router.push('/documents')}>
          <Notice icon="alert-circle" tone="orange" text="Upload your licence & ID before pickup — tap to upload" />
        </Pressable>
      )}

      {q.couponValid && app.coupon ? (
        <Row gap={12} style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 14, backgroundColor: colors.white }}>
          <Icon name="tag" size={20} color={colors.green} />
          <View style={{ flex: 1 }}>
            <Txt size={15} weight="medium">{`${app.coupon} applied`}</Txt>
            <Txt size={13} color={colors.green}>{`You save ${rupees(q.discount)}`}</Txt>
          </View>
          <Pressable onPress={() => app.setCoupon(null)}><Txt size={14} weight="medium" color={colors.muted}>Remove</Txt></Pressable>
        </Row>
      ) : (
        <View style={{ gap: 6 }}>
          <Field icon="tag" placeholder="Coupon code (try FIRST20)" value={code} onChangeText={(t) => { setCode(t); setErr(''); }} right={<Pressable onPress={apply}><Txt size={14} weight="semibold" color={colors.accent}>Apply</Txt></Pressable>} />
          {!!err && <Txt size={12} color={colors.red}>{err}</Txt>}
          <Pressable onPress={() => router.push('/offers')}><Txt size={13} weight="semibold" color={colors.accent}>View all offers</Txt></Pressable>
        </View>
      )}

      <View style={{ gap: 12 }}>
        <Txt size={17} weight="semibold">Price details</Txt>
        <KV label={`${rupees(v.pricePerDay)} × ${q.days} day${q.days > 1 ? 's' : ''}`} value={rupees(q.rent)} />
        {q.discount > 0 && <KV label="Coupon" value={`– ${rupees(q.discount)}`} valueColor={colors.green} />}
        <KV label="Taxes & fees (GST 18%)" value={rupees(q.taxes)} />
        <KV label="Refundable deposit" value={rupees(q.deposit)} />
        <Divider />
        <KV label="Total" value={rupees(q.total)} bold />
      </View>

      <Card pad={0} gap={0}>
        {METHODS.map((m, i) => (
          <Pressable key={m} onPress={() => app.setPayMethod(m === 'Debit / Credit card' ? 'Card' : m)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: colors.line }}>
            <Txt size={15} weight="medium" style={{ flex: 1 }}>{m}</Txt>
            <Radio on={app.payMethod === (m === 'Debit / Credit card' ? 'Card' : m)} />
          </Pressable>
        ))}
      </Card>
      <Row gap={6}>
        <Icon name="lock" size={14} color={colors.green} />
        <Txt size={12} color={colors.muted} style={{ flex: 1 }}>Payments are processed securely by Razorpay. You can change the method on the next screen.</Txt>
      </Row>

      {paying && (
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <ActivityIndicator size="large" color={colors.ink} />
          <Txt size={15} weight="medium">Processing payment…</Txt>
        </View>
      )}
    </Screen>
  );
}
