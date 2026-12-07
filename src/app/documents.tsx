// 09 · My documents
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Card, Divider, Icon, Row, Screen, Tile, TopBar, Txt } from '../components/ui';
import { useApp } from '../store/AppStore';
import { colors, gradients } from '../theme';
import { GradientBox } from '../components/ui';

export default function Documents() {
  const { docs } = useApp();
  const items: { key: keyof typeof docs; label: string; file: string }[] = [ // file kept for reference
    { key: 'dlFront', label: 'Driving licence – front', file: 'dl_front.jpg' },
    { key: 'dlBack', label: 'Driving licence – back', file: 'dl_back.jpg' },
    { key: 'idProof', label: 'ID proof', file: 'id_proof.jpg' },
  ];
  return (
    <Screen>
      <TopBar title="My documents" />
      <Txt size={15} color={colors.muted}>Upload once and use for every trip. Our staff will check your original licence at pickup.</Txt>
      <Card pad={0} gap={0}>
        {items.map((it, i) => (
          <View key={it.key}>
            {i > 0 && <Divider />}
            <Row gap={14} style={{ padding: 16 }}>
              <Tile icon="file-text" />
              <View style={{ flex: 1 }}>
                <Txt size={15} weight="medium">{it.label}</Txt>
                <Txt size={13} color={colors.muted}>{docs[it.key] ? 'Uploaded · tap ✓ to view or replace' : it.key === 'idProof' ? 'Aadhaar, PAN or Passport' : 'Not uploaded yet'}</Txt>
              </View>
              {docs[it.key] ? (
                <Pressable onPress={() => router.push({ pathname: '/sheet/camera-permission', params: { doc: it.key } })} style={{ backgroundColor: colors.greenLight, borderRadius: 999, padding: 5 }}>
                  <Icon name="check" size={14} color={colors.green} />
                </Pressable>
              ) : (
                <Pressable onPress={() => router.push({ pathname: '/sheet/camera-permission', params: { doc: it.key } })}>
                  <GradientBox colors={gradients.primary} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12 }}>
                    <Icon name="upload" size={16} color={colors.white} />
                    <Txt size={14} weight="semibold" color={colors.white}>Upload</Txt>
                  </GradientBox>
                </Pressable>
              )}
            </Row>
          </View>
        ))}
      </Card>
      <Row gap={10}>
        <Icon name="info" size={18} color={colors.muted} />
        <Txt size={13} color={colors.muted} style={{ flex: 1 }}>Photo (JPG or PNG), up to 5 MB. Make sure all text is readable.</Txt>
      </Row>
    </Screen>
  );
}
