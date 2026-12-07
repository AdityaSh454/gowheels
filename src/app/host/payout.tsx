// H7 · Payout details
import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Field, Footer, Notice, Screen, Segmented, TopBar, Txt } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { colors } from '../../theme';

export default function Payout() {
  const { payout, setPayout, user } = useApp();
  const [mode, setMode] = useState<'Bank account' | 'UPI'>(payout?.mode ?? 'Bank account');
  const [f, setF] = useState({ name: payout?.name ?? user.name, acc: payout?.acc ?? '', ifsc: payout?.ifsc ?? '', upi: payout?.upi ?? '', pan: payout?.pan ?? '' });
  const ifscOk = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(f.ifsc);
  return (
    <Screen footer={<Footer><Btn label="Save payout details" style={{ flex: 1 }} onPress={() => { setPayout({ mode, ...f }); router.back(); }} /></Footer>}>
      <TopBar title="Payout details" />
      <Txt size={14} color={colors.muted}>Your earnings are sent here every Monday.</Txt>
      <Segmented options={['Bank account', 'UPI'] as const} value={mode} onChange={setMode} />
      <Field label="Account holder name" value={f.name} onChangeText={(name) => setF({ ...f, name })} />
      {mode === 'Bank account' ? (
        <View style={{ gap: 16 }}>
          <Field label="Account number" value={f.acc} keyboardType="number-pad" onChangeText={(acc) => setF({ ...f, acc: acc.replace(/\D/g, '') })} placeholder="Enter account number" />
          <Field label="IFSC code" value={f.ifsc} maxLength={11} onChangeText={(ifsc) => setF({ ...f, ifsc: ifsc.toUpperCase() })} placeholder="HDFC0001234" hint={ifscOk ? '✓ Valid IFSC format' : undefined} hintColor={colors.green} />
        </View>
      ) : (
        <Field label="UPI ID" value={f.upi} onChangeText={(upi) => setF({ ...f, upi })} placeholder="name@okaxis" icon="at-sign" />
      )}
      <Field label="PAN (for tax)" value={f.pan} maxLength={10} onChangeText={(pan) => setF({ ...f, pan: pan.toUpperCase() })} placeholder="ABCDE1234F" />
      <Notice icon="lock" text="Your details are encrypted and only used to send payouts." />
    </Screen>
  );
}
