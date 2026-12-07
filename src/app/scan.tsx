// A5 · Upload a document (driving licence front/back, ID proof) — camera or gallery
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Btn, GradientBox, Icon, Notice, Row, Screen, Spacer, TopBar, Txt } from '../components/ui';
import { Picked, pickFrom } from '../lib/upload';
import { DocKey, useApp } from '../store/AppStore';
import { colors } from '../theme';

const TITLES: Record<DocKey, string> = { dlFront: 'Driving licence · front', dlBack: 'Driving licence · back', idProof: 'ID proof' };

export default function Scan() {
  const { doc = 'dlFront' } = useLocalSearchParams<{ doc?: DocKey }>();
  const { docs, uploadDoc, docUrl } = useApp();
  const [file, setFile] = useState<Picked | null>(null);
  const [existing, setExisting] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    let alive = true;
    docUrl(doc).then((u) => alive && setExisting(u)).catch(() => {});
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  const pick = async (source: 'camera' | 'library') => {
    setErr('');
    const f = await pickFrom(source);
    if (f) setFile(f);
  };
  const upload = async () => {
    if (!file) return;
    setBusy(true);
    setErr('');
    try {
      await uploadDoc(doc, file);
      router.back();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const preview = file?.uri ?? existing;
  return (
    <Screen contentStyle={{ gap: 16, paddingBottom: 28 }}>
      <TopBar title={TITLES[doc] ?? 'Upload document'} icon="x" />
      <Txt size={14} color={colors.muted}>{doc === 'idProof' ? 'Aadhaar, PAN or Passport. Make sure your name and photo are clear.' : 'Place the card on a flat surface. All 4 corners and text should be readable.'}</Txt>
      <GradientBox colors={['#1F2937', '#111827']} horizontal={false} style={{ height: 230, borderRadius: 20, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        {preview ? (
          <Image source={{ uri: preview }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
        ) : (
          <GradientBox colors={['#DBEAFE', '#E0E7FF', '#F5F3FF']} horizontal={false} style={{ width: 260, height: 160, borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 60, height: 60, borderRadius: 10, backgroundColor: '#C7D2FE', alignItems: 'center', justifyContent: 'center' }}><Icon name="user" size={28} color={colors.ink} /></View>
            <View style={{ flex: 1, gap: 9 }}>{[110, 140, 90, 120].map((w) => <View key={w} style={{ width: w * 0.85, height: 8, borderRadius: 4, backgroundColor: colors.indigoSoft }} />)}</View>
          </GradientBox>
        )}
      </GradientBox>
      {!file && docs[doc] ? <Notice icon="check" tone="green" text="Already uploaded. You can replace it with a new photo." /> : null}
      <Row gap={14} style={{ justifyContent: 'center' }}>
        {['Good light', 'No glare', 'All corners'].map((t) => (
          <Row key={t} gap={4}><Icon name="check" size={14} color={colors.green} /><Txt size={12} weight="medium" color={colors.muted}>{t}</Txt></Row>
        ))}
      </Row>
      {!!err && <Notice icon="alert-circle" tone="red" text={err} />}
      <Spacer />
      {file ? (
        <>
          <Btn label={busy ? 'Uploading…' : 'Upload this photo'} icon={busy ? undefined : 'upload'} disabled={busy} onPress={upload} />
          {busy ? <ActivityIndicator color={colors.accent} /> : <Btn label="Retake" kind="text" onPress={() => setFile(null)} />}
        </>
      ) : (
        <>
          <Btn label="Take photo" icon="camera" onPress={() => pick('camera')} />
          <Btn label="Choose from gallery" kind="secondary" icon="image" onPress={() => pick('library')} />
        </>
      )}
      <Row gap={6} style={{ justifyContent: 'center' }}>
        <Icon name="lock" size={14} color={colors.muted} />
        <Txt size={12} color={colors.muted}>Private · only you and GoWheels staff can see this</Txt>
      </Row>
    </Screen>
  );
}
