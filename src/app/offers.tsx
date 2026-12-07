// A2 · Offers & coupons
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Field, GradientBox, Icon, Row, Screen, Tile, TopBar, Txt, cardShadow } from '../components/ui';
import { coupons } from '../data/mock';
import { useApp } from '../store/AppStore';
import { colors, gradients } from '../theme';

const STUBS = [['#3B82F6', '#6366F1'], ['#8B5CF6', '#A78BFA'], ['#EC4899', '#F472B6']] as const;

export default function Offers() {
  const { coupon, setCoupon } = useApp();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const apply = (c: string) => {
    const found = coupons.find((x) => x.code === c.trim().toUpperCase());
    if (!found) return setMsg('Invalid code');
    setCoupon(found.code);
    setMsg(`${found.code} will be applied at checkout`);
  };
  return (
    <Screen contentStyle={{ gap: 14 }}>
      <TopBar title="Offers & coupons" />
      <Row gap={10}>
        <View style={{ flex: 1 }}><Field icon="tag" placeholder="Enter coupon code" value={code} onChangeText={setCode} /></View>
        <Btn label="Apply" kind="ghost" small onPress={() => apply(code)} />
      </Row>
      {!!msg && <Txt size={13} color={msg.startsWith('Invalid') ? colors.red : colors.green}>{msg}</Txt>}
      <GradientBox colors={['#EEF2FF', '#FCE7F3']} style={{ borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={16} weight="semibold">Refer & earn ₹500</Txt>
          <Txt size={13} color={colors.muted}>Your friend gets ₹500 off their first trip too.</Txt>
          <Txt size={14} weight="semibold" color={colors.accent}>Invite friends →</Txt>
        </View>
        <Tile icon="gift" size={52} iconSize={26} grad={gradients.primary} color={colors.white} radius={16} />
      </GradientBox>
      <Txt size={13} weight="medium" color={colors.muted}>Available offers</Txt>
      {coupons.map((c, i) => {
        const on = coupon === c.code;
        return (
          <View key={c.code} style={{ flexDirection: 'row', backgroundColor: colors.white, borderRadius: 16, borderWidth: 1, borderColor: on ? colors.indigoSoft : colors.soft, overflow: 'hidden', ...cardShadow }}>
            <GradientBox colors={STUBS[i % 3]} horizontal={false} style={{ width: 72, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="percent" size={26} color={colors.white} />
            </GradientBox>
            <View style={{ flex: 1, padding: 14, gap: 3 }}>
              <Row>
                <View style={{ backgroundColor: colors.accentLight, borderRadius: 6, paddingVertical: 3, paddingHorizontal: 8, borderWidth: 1, borderColor: colors.indigoSoft, borderStyle: 'dashed' }}>
                  <Txt size={12} weight="semibold" color={colors.ink}>{c.code}</Txt>
                </View>
                <View style={{ flex: 1 }} />
                <Pressable onPress={() => { setCoupon(on ? null : c.code); router.canGoBack() && on === false ? setMsg(`${c.code} will be applied at checkout`) : setMsg(''); }}>
                  <Txt size={14} weight="semibold" color={on ? colors.green : colors.accent}>{on ? 'Applied' : 'Apply'}</Txt>
                </Pressable>
              </Row>
              <Txt size={15} weight="semibold">{c.title}</Txt>
              <Txt size={12} color={colors.muted}>{c.desc}</Txt>
              <Txt size={11} weight="medium" color={colors.light}>{c.valid}</Txt>
            </View>
          </View>
        );
      })}
    </Screen>
  );
}
