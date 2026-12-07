// B3 · Pickup pass — code/QR the hub staff scans, plus a checklist.
import { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Btn, Card, Checkbox, Footer, Row, Screen, TopBar, Txt } from '../../components/ui';
import { hubById } from '../../data/mock';
import { useApp } from '../../store/AppStore';
import { colors } from '../../theme';
import { time } from '../../utils/format';

/** Simple QR-looking pattern generated from the booking id (visual only). */
function QR({ seed, size = 168 }: { seed: string; size?: number }) {
  const n = 21;
  const cell = Math.floor((size - 12) / n);
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const finder = (r: number, c: number) => {
    for (const [R, C] of [[0, 0], [0, 14], [14, 0]]) {
      if (r >= R && r < R + 7 && c >= C && c < C + 7) {
        const rr = r - R, cc = c - C;
        return rr === 0 || rr === 6 || cc === 0 || cc === 6 || (rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4) ? 1 : 0;
      }
    }
    return -1;
  };
  return (
    <View style={{ width: size, height: size, padding: 6, backgroundColor: colors.white }}>
      {Array.from({ length: n }).map((_, r) => (
        <View key={r} style={{ flexDirection: 'row' }}>
          {Array.from({ length: n }).map((__, c) => {
            const f = finder(r, c);
            const on = f === -1 ? ((r * 7 + c * 13 + r * c + h) % 5) < 2 : f === 1;
            return <View key={c} style={{ width: cell, height: cell, backgroundColor: on ? colors.text : colors.white }} />;
          })}
        </View>
      ))}
    </View>
  );
}

export default function PickupPass() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const b = useApp().bookings.find((x) => x.id === id);
  const [checks, setChecks] = useState([true, true, false, false]);
  if (!b) return null;
  const items = ['Carry your original driving licence', 'Carry ID proof (Aadhaar / PAN)', 'Reach 10 minutes early', 'Check fuel level & photos with staff'];
  return (
    <Screen footer={<Footer><Btn label="Call hub" kind="secondary" icon="phone" /><Btn label="Get directions" icon="navigation" style={{ flex: 1 }} /></Footer>}>
      <TopBar title="Pickup pass" />
      <Card gap={10} pad={20} style={{ alignItems: 'center' }}>
        <Txt size={14} weight="medium" color={colors.muted}>Show this code at the hub</Txt>
        <QR seed={b.id} />
        <Txt size={26} weight="bold" style={{ letterSpacing: 1 }}>{b.id}</Txt>
        <Txt size={13} color={colors.muted}>{`${time(b.pickup)} · ${hubById(b.hubId).name}`}</Txt>
      </Card>
      <Card gap={12}>
        <Txt size={16} weight="semibold">Before you go</Txt>
        {items.map((t, i) => (
          <Row key={t} gap={12}>
            <Checkbox on={checks[i]} onPress={() => setChecks(checks.map((c, j) => (j === i ? !c : c)))} />
            <Txt size={14} color={checks[i] ? colors.muted : colors.text} style={{ flex: 1 }}>{t}</Txt>
          </Row>
        ))}
      </Card>
    </Screen>
  );
}
