// H4 · Host – my listings
import { useCallback } from 'react';
import { Pressable, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Badge, Btn, Card, Divider, EmptyState, GradientBox, Icon, Photo, Row, Screen, Txt } from '../../components/ui';
import { useApp } from '../../store/AppStore';
import { colors, gradients } from '../../theme';
import { rupees } from '../../utils/format';

export default function Host() {
  const { listings, resetDraft, refresh } = useApp();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useFocusEffect(useCallback(() => { refresh(); }, []));
  const earned = listings.reduce((s, l) => s + l.earned, 0);
  const startNew = () => {
    resetDraft();
    router.push('/host/new/details');
  };
  return (
    <Screen contentStyle={{ gap: 20, paddingTop: 12 }}>
      <Row gap={12}>
        <Txt size={28} weight="bold" style={{ flex: 1 }}>My listings</Txt>
        <Pressable onPress={startNew} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.accentLight, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 }}>
          <Icon name="plus" size={16} color={colors.accent} />
          <Txt size={14} weight="semibold" color={colors.accent}>Add</Txt>
        </Pressable>
      </Row>

      <Pressable onPress={() => router.push('/host/earnings')}>
        <GradientBox colors={gradients.tint} style={{ borderRadius: 16, padding: 18, flexDirection: 'row' }}>
          {[
            [rupees(earned), 'Earned this month'],
            [String(listings.length), 'Listed'],
            [String(listings.filter((l) => l.status === 'live').length), 'Live'],
          ].map(([v, l]) => (
            <View key={l} style={{ flex: 1 }}>
              <Txt size={20} weight="bold">{v}</Txt>
              <Txt size={12} color={colors.muted}>{l}</Txt>
            </View>
          ))}
        </GradientBox>
      </Pressable>

      {listings.length === 0 ? (
        <EmptyState icon="key" title="No vehicles listed" sub="List your car or bike and start earning when you’re not using it.">
          <Btn label="List your vehicle" onPress={startNew} style={{ alignSelf: 'stretch' }} />
        </EmptyState>
      ) : (
        listings.map((l) => (
          <Card key={l.id} gap={12} onPress={() => router.push(`/host/listing/${l.id}`)}>
            <Row gap={14}>
              <Photo type={l.type} uri={l.photoUrls.Front ?? Object.values(l.photoUrls)[0]} w={96} h={72} />
              <View style={{ flex: 1, gap: 4 }}>
                <Badge label={l.status === 'live' ? (l.available ? 'Live' : 'Paused') : l.status === 'review' ? 'Under review' : 'Rejected'} tone={l.status === 'live' ? (l.available ? 'green' : 'gray') : l.status === 'review' ? 'orange' : 'red'} />
                <Txt size={16} weight="semibold">{l.name}</Txt>
                <Txt size={13} color={colors.muted}>{[l.reg, `${rupees(l.price)}/day`].filter(Boolean).join(" · ")}</Txt>
              </View>
              <Icon name="more-horizontal" size={20} color={colors.muted} />
            </Row>
            <Divider />
            <Row>
              <Txt size={13} color={colors.muted} style={{ flex: 1 }}>{l.status === 'live' ? `${l.note} · Earned ${rupees(l.earned)}` : l.note}</Txt>
              <Txt size={14} weight="semibold" color={colors.accent}>{l.status === 'live' ? 'Manage' : 'View'}</Txt>
            </Row>
          </Card>
        ))
      )}
      <Row gap={10}>
        <Btn label="Earnings" kind="secondary" small icon="bar-chart-2" style={{ flex: 1 }} onPress={() => router.push('/host/earnings')} />
        <Btn label="Payout details" kind="secondary" small icon="briefcase" style={{ flex: 1 }} onPress={() => router.push('/host/payout')} />
      </Row>
    </Screen>
  );
}
