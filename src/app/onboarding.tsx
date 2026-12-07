// S2 · Onboarding
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, GradientBox, Icon, Row, Screen, Spacer, Txt } from '../components/ui';
import { colors, gradients } from '../theme';
import { Logo } from '../components/logo';

export default function Onboarding() {
  return (
    <Screen contentStyle={{ gap: 22, paddingBottom: 32 }}>
      <Row style={{ paddingTop: 8 }}>
        <View style={{ flex: 1 }}><Logo size={30} /></View>
        <Pressable onPress={() => router.replace('/login')}><Txt size={15} weight="semibold" color={colors.muted}>Skip</Txt></Pressable>
      </Row>
      <GradientBox colors={gradients.photo} horizontal={false} style={{ height: 300, borderRadius: 28, alignItems: 'center', justifyContent: 'center', gap: 18 }}>
        <Row gap={18} style={{ alignItems: 'flex-end' }}>
          <Icon name="car" size={110} color={colors.indigoSoft} />
          <Icon name="bike" size={78} color={colors.indigoSoft} />
        </Row>
        <Row gap={6} style={{ backgroundColor: colors.white, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 16 }}>
          <Icon name="star-fill" size={14} color={colors.amber} />
          <Txt size={13} weight="semibold">Trusted by 50,000+ riders</Txt>
        </Row>
      </GradientBox>
      <Row gap={6}>
        <View style={{ width: 22, height: 6, borderRadius: 3, backgroundColor: colors.accent }} />
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#D1D5DB' }} />
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#D1D5DB' }} />
      </Row>
      <Txt size={26} weight="bold">Self-drive cars & bikes, whenever you need</Txt>
      <Txt size={15} color={colors.muted}>Book by the hour or day, pick up from a hub near you, and drive with full insurance.</Txt>
      <Spacer />
      <Btn label="Get started" icon="arrow-right" iconRight onPress={() => router.replace('/login')} />
      <Btn label="I already have an account" kind="text" onPress={() => router.replace('/login')} />
    </Screen>
  );
}
