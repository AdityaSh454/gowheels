// E5 · Camera permission (asked before scanning a document)
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Btn, GradientBox, Icon, Row, Sheet, Txt } from '../../components/ui';
import { colors, gradients } from '../../theme';

export default function CameraPermission() {
  const { doc } = useLocalSearchParams<{ doc?: string }>();
  return (
    <Sheet title="">
      <View style={{ alignItems: 'center', gap: 14 }}>
        <GradientBox colors={gradients.primary} style={{ width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="camera" size={36} color={colors.white} />
        </GradientBox>
        <Txt size={22} weight="bold" center>Allow camera access</Txt>
        <Txt size={14} color={colors.muted} center>We need your camera to scan your driving licence and take vehicle photos. Photos are used only for your bookings.</Txt>
        <Row gap={6}>
          <Icon name="lock" size={14} color={colors.muted} />
          <Txt size={12} color={colors.muted}>You can change this anytime in Settings</Txt>
        </Row>
      </View>
      <Btn label="Allow camera" onPress={() => router.replace({ pathname: '/scan', params: { doc: doc ?? 'dlFront' } })} />
      <Btn label="Not now" kind="text" onPress={() => router.back()} />
    </Sheet>
  );
}
