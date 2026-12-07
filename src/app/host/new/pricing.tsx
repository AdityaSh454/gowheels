// H3 · Pricing, hub & documents
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Badge, Btn, Card, Checkbox, Chip, Field, Footer, Icon, Notice, Photo, Row, Screen, Stepper, Tile, TopBar, Txt } from '../../../components/ui';
import { hubs } from '../../../data/mock';
import { chooseImage } from '../../../lib/upload';
import { useApp } from '../../../store/AppStore';
import { colors } from '../../../theme';

const DOCS = [
  { key: 'rc', label: 'Registration certificate (RC)' },
  { key: 'insurance', label: 'Insurance' },
  { key: 'puc', label: 'Pollution certificate (PUC)' },
] as const;

export default function HostPricing() {
  const { draft, setDraft, submitListing } = useApp();
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState('');
  const [err, setErr] = useState('');
  const set = (p: Partial<typeof draft>) => setDraft({ ...draft, ...p });
  const allDocs = draft.docs.rc && draft.docs.insurance && draft.docs.puc;
  const ok = allDocs && draft.confirmed && Number(draft.price.replace(/,/g, '')) > 0;
  const hint = draft.type === 'car' ? 'Similar cars nearby earn ₹2,400–₹2,900/day' : 'Similar bikes nearby earn ₹800–₹1,200/day';
  return (
    <Screen
      footer={
        <Footer>
          <Btn label="Back" kind="secondary" style={{ flex: 1 }} onPress={() => router.back()} />
          <Btn label={sending ? progress || 'Submitting…' : 'Submit'} icon="check" style={{ flex: 1, opacity: ok ? 1 : 0.5 }} onPress={async () => {
            if (!ok || sending) return;
            setSending(true);
            setErr('');
            try {
              await submitListing((d, t) => setProgress(`Uploading ${d}/${t}…`));
              router.replace('/host/new/submitted');
            } catch (e) {
              setErr((e as Error).message);
            } finally {
              setSending(false);
              setProgress('');
            }
          }} />
        </Footer>
      }
    >
      <TopBar title="Price & documents" />
      <Stepper step={3} label="Pricing & documents" />
      <Field label="Price per day" prefix="₹" value={draft.price} keyboardType="number-pad" onChangeText={(t) => { const n = t.replace(/\D/g, ''); set({ price: n ? Number(n).toLocaleString('en-IN') : '' }); }} hint={hint} hintColor={colors.green} />
      <View style={{ gap: 8 }}>
        <Txt size={13} weight="medium" color={colors.muted}>Pickup hub</Txt>
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          {hubs.map((h) => <Chip key={h.id} icon="map-pin" label={h.name.replace(' Hub', '')} on={draft.hubId === h.id} onPress={() => set({ hubId: h.id })} />)}
        </Row>
      </View>
      <View style={{ gap: 8 }}>
        <Txt size={13} weight="medium" color={colors.muted}>Vehicle documents</Txt>
        <Card pad={6} gap={0}>
          {DOCS.map((d) => {
            const done = draft.docs[d.key];
            return (
              <Pressable key={d.key} onPress={async () => { const f = await chooseImage(d.label); if (f) set({ docs: { ...draft.docs, [d.key]: f } }); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10 }}>
                {done ? <Photo type={draft.type} uri={done.uri} w={38} h={38} radius={10} /> : <Tile icon="file-text" size={38} iconSize={18} />}
                <Txt size={14} style={{ flex: 1 }}>{d.label}</Txt>
                {done ? <Badge label="Added" tone="green" /> : <Row gap={4}><Icon name="upload" size={16} color={colors.accent} /><Txt size={13} weight="semibold" color={colors.accent}>Upload</Txt></Row>}
              </Pressable>
            );
          })}
        </Card>
      </View>
      {!!err && <Notice icon="alert-circle" tone="red" text={err} />}
      <Pressable onPress={() => set({ confirmed: !draft.confirmed })} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <Checkbox on={draft.confirmed} onPress={() => set({ confirmed: !draft.confirmed })} />
        <Txt size={13} color={colors.muted} style={{ flex: 1 }}>I confirm I own this vehicle, the documents are valid, and I agree to the host terms.</Txt>
      </Pressable>
    </Screen>
  );
}
