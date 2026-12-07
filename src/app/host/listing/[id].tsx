// H6 · Manage listing
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Badge, Btn, Card, EmptyState, Field, Notice, Photo, Row, Screen, SectionTitle, Toggle, TopBar, Txt } from '../../../components/ui';
import { hubById } from '../../../data/mock';
import { useApp } from '../../../store/AppStore';
import { rupees } from '../../../utils/format';
import { colors } from '../../../theme';

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function ManageListing() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { listings, updateListing, removeListing, demo } = useApp();
  const l = listings.find((x) => x.id === id);
  const [available, setAvailable] = useState(l?.available ?? true);
  const [price, setPrice] = useState(l ? l.price.toLocaleString('en-IN') : '');
  const [blocked, setBlocked] = useState<string[]>(l?.blockedDates ?? []);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  if (!l) {
    return (
      <Screen>
        <TopBar title="Manage listing" />
        <EmptyState icon="key" title="Listing not found" sub="It may have been removed." />
      </Screen>
    );
  }
  const today = new Date();
  const days = Array.from({ length: 14 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i));
  const priceNum = Number(price.replace(/,/g, '')) || 0;
  const statusBadge = l.status === 'live' ? (available ? ['Live', 'green'] : ['Paused', 'gray']) : l.status === 'review' ? ['In review', 'orange'] : ['Rejected', 'red'];

  const save = async () => {
    if (priceNum <= 0) return setErr('Please enter a price.');
    setSaving(true);
    setErr('');
    try {
      await updateListing(l.id, { price: priceNum, available, blockedDates: blocked });
      router.back();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  };
  const remove = () => {
    const go = async () => {
      try {
        await removeListing(l.id);
        router.back();
      } catch (e) {
        setErr((e as Error).message);
      }
    };
    if (Platform.OS === 'web') return go();
    Alert.alert('Remove listing?', `${l.name} will no longer be shown to customers.`, [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: go },
    ]);
  };

  return (
    <Screen contentStyle={{ gap: 16 }}>
      <TopBar title="Manage listing" />
      <Card>
        <Row gap={12}>
          <Photo type={l.type} uri={l.photoUrls.Front ?? Object.values(l.photoUrls)[0]} w={72} h={56} radius={12} />
          <View style={{ flex: 1, gap: 2 }}>
            <Txt size={15} weight="semibold" lines={1}>{l.name}</Txt>
            <Txt size={12} color={colors.muted}>{`${l.reg || 'No reg. number'} · ${hubById(l.hubId).name}`}</Txt>
          </View>
          <Badge label={statusBadge[0]} tone={statusBadge[1] as 'green'} />
        </Row>
        <Row>
          <View style={{ flex: 1 }}>
            <Txt size={14} weight="medium">Available for booking</Txt>
            <Txt size={12} color={colors.muted}>{available ? 'Customers can book this vehicle' : 'Hidden from search'}</Txt>
          </View>
          <Toggle value={available} onChange={setAvailable} />
        </Row>
      </Card>
      {l.status === 'review' && <Notice icon="clock" tone="orange" text="Our team is checking your photos & documents. You’ll be live within 24 hours." />}
      <SectionTitle title="Photos" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {(l.photos.length ? l.photos : ['Front', 'Back', 'Left side', 'Right side']).map((p) => (
          <View key={p} style={{ gap: 4 }}>
            <Photo type={l.type} uri={l.photoUrls[p]} w={110} h={80} radius={12} />
            <Txt size={11} color={colors.muted}>{p}</Txt>
          </View>
        ))}
      </ScrollView>
      <Field label="Price per day" prefix="₹" value={price} keyboardType="number-pad" onChangeText={(t) => { const n = t.replace(/\D/g, ''); setPrice(n ? Number(n).toLocaleString('en-IN') : ''); }} hint={`You earn ${rupees(Math.round(priceNum * 0.8))}/day after platform fee`} />
      <SectionTitle title="Availability · next 14 days" />
      <Card gap={10}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {days.map((d) => {
            const k = key(d);
            const isBlocked = blocked.includes(k);
            return (
              <Pressable key={k} onPress={() => setBlocked(isBlocked ? blocked.filter((x) => x !== k) : [...blocked, k])} style={{ width: '12.6%', aspectRatio: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: isBlocked ? colors.soft : colors.accentLight }}>
                <Txt size={13} weight="medium" color={isBlocked ? colors.light : colors.text} style={isBlocked ? { textDecorationLine: 'line-through' } : undefined}>{String(d.getDate())}</Txt>
              </Pressable>
            );
          })}
        </View>
        <Row gap={14}>
          {[[colors.accentLight, 'Open'], [colors.soft, 'Blocked by you']].map(([c, t]) => (
            <Row key={t} gap={6}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: c }} /><Txt size={12} color={colors.muted}>{t}</Txt></Row>
          ))}
        </Row>
        <Txt size={12} color={colors.light}>Tap a day to block or unblock it.</Txt>
      </Card>
      {demo && l.status === 'live' && (
        <>
          <SectionTitle title="Upcoming booking" />
          <Card gap={4}>
            <Txt size={14} weight="semibold">Amit S. · 2 days</Txt>
            <Txt size={12} color={colors.muted}>{`${days[2].toDateString().slice(0, 10)} – ${days[4].toDateString().slice(0, 10)} · You earn ${rupees(4000)}`}</Txt>
          </Card>
        </>
      )}
      {!!err && <Notice icon="alert-circle" tone="red" text={err} />}
      <Btn label={saving ? 'Saving…' : 'Save changes'} onPress={save} />
      <Btn label="Remove listing" kind="text" style={{ marginTop: -6 }} onPress={remove} />
    </Screen>
  );
}
