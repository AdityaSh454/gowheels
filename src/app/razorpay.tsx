// Secure payment — opens Razorpay Checkout inside the app, then confirms the booking on the server.
import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, View } from 'react-native';
import { router } from 'expo-router';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { Icon, Row, Screen, TopBar, Txt } from '../components/ui';
import { checkoutHtml, PaymentResult } from '../lib/payments';
import { useApp } from '../store/AppStore';
import { colors } from '../theme';
import { rupees } from '../utils/format';

type Msg = { type: 'success'; data: PaymentResult } | { type: 'dismiss'; error?: { description?: string } | null } | { type: 'error'; message: string };
const METHOD: Record<string, string> = { UPI: 'upi', Card: 'card', Netbanking: 'netbanking' };

export default function RazorpayScreen() {
  const { pendingOrder: o, completePayment, user } = useApp();
  const [verifying, setVerifying] = useState(false);
  const done = useRef(false);

  const html = useMemo(() => {
    if (!o) return '';
    return checkoutHtml({
      key: o.key_id,
      amount: o.amount,
      currency: o.currency,
      order_id: o.order_id,
      name: 'GoWheels',
      description: `${o.quote.name} · ${o.quote.days} day${o.quote.days > 1 ? 's' : ''}`,
      prefill: { name: o.prefill.name || user.name, email: o.prefill.email || user.email, contact: o.prefill.contact || user.phone.replace(/\D/g, ''), method: METHOD[o.method] },
      theme: { color: '#4F46E5' },
      retry: { enabled: true, max_count: 3 },
    });
  }, [o, user]);

  const fail = (reason: string, refunded = false) => {
    if (!o) return router.back();
    router.replace({ pathname: '/payment-failed/[id]', params: { id: o.vehicleId, reason, refunded: refunded ? '1' : '' } });
  };

  const onMsg = async (raw: string) => {
    if (done.current) return;
    let m: Msg;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    if (m.type === 'success') {
      done.current = true;
      setVerifying(true);
      try {
        const b = await completePayment(m.data);
        router.replace(`/confirmed/${b.id}`);
      } catch (e) {
        fail((e as Error).message, !!(e as { refunded?: boolean }).refunded);
      }
    } else if (m.type === 'dismiss') {
      done.current = true;
      if (m.error?.description) fail(m.error.description);
      else router.back();
    } else if (m.type === 'error') {
      done.current = true;
      fail(m.message);
    }
  };

  // Web: the checkout page runs in an iframe and talks to us with postMessage
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const h = (e: MessageEvent) => typeof e.data === 'string' && onMsg(e.data);
    window.addEventListener('message', h);
    return () => window.removeEventListener('message', h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [o]);

  if (!o) {
    return (
      <Screen>
        <TopBar title="Payment" />
        <Txt color={colors.muted}>No payment in progress.</Txt>
      </Screen>
    );
  }

  return (
    <Screen scroll={false} contentStyle={{ paddingHorizontal: 0, gap: 0 }}>
      <View style={{ paddingHorizontal: 20 }}>
        <TopBar title="Secure payment" icon="x" onBack={() => !verifying && router.back()} />
        <Row gap={8} style={{ paddingBottom: 10 }}>
          <Icon name="lock" size={14} color={colors.green} />
          <Txt size={13} color={colors.muted} style={{ flex: 1 }}>{`Paying ${rupees(o.amount / 100)} via Razorpay`}</Txt>
        </Row>
      </View>
      <View style={{ flex: 1, backgroundColor: colors.surface }}>
        {Platform.OS === 'web'
          ? createElement('iframe', { srcDoc: html, title: 'Razorpay', style: { border: 0, width: '100%', height: '100%' } })
          : (
            <WebView
              originWhitelist={['*']}
              source={{ html, baseUrl: 'https://gowheels.app' }}
              onMessage={(e: WebViewMessageEvent) => onMsg(e.nativeEvent.data)}
              javaScriptEnabled
              domStorageEnabled
              setSupportMultipleWindows={false}
              onShouldStartLoadWithRequest={(req) => {
                // UPI apps (GPay, PhonePe, Paytm…) open outside the app
                if (!/^(https?|about|data|blob):/i.test(req.url)) {
                  Linking.openURL(req.url).catch(() => {});
                  return false;
                }
                return true;
              }}
              startInLoadingState
              renderLoading={() => <ActivityIndicator style={{ marginTop: 40 }} color={colors.ink} />}
            />
          )}
        {verifying && (
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <ActivityIndicator size="large" color={colors.ink} />
            <Txt size={15} weight="medium">Confirming your booking…</Txt>
          </View>
        )}
      </View>
    </Screen>
  );
}
