// A6 · Help & support
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Card, Field, GradientBox, Icon, ListGroup, Photo, Row, Screen, Tile, TopBar, Txt } from '../components/ui';
import { faqs, vehicleById } from '../data/mock';
import { useApp } from '../store/AppStore';
import { colors, gradients } from '../theme';

const ANSWERS: Record<string, string> = {
  'How does the security deposit work?': 'The deposit is refunded within 3–5 working days after you return the vehicle, minus any extra km, late fee or damage.',
  'What documents do I need?': 'Your original driving licence and one ID proof (Aadhaar, PAN or Passport). Upload photos in the app before pickup.',
  'How do I extend my trip?': 'Open the trip and tap “Extend trip”. You pay only for the extra time.',
  'What if I return the vehicle late?': 'A late fee of ₹300 per hour applies. Extend your trip in the app to avoid it.',
  'When will I get my refund?': 'Refunds go back to your original payment method in 3–5 working days.',
};

export default function Help() {
  const { bookings } = useApp();
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const next = bookings.find((b) => b.status === 'confirmed');
  const v = next ? vehicleById(next.vehicleId) : undefined;
  return (
    <Screen contentStyle={{ gap: 14 }}>
      <TopBar title="Help & support" />
      <Field icon="search" placeholder="Search help articles" value={q} onChangeText={setQ} />
      <Row gap={10}>
        {[['phone', 'Call us', 'tel:+918000000000'], ['message-circle', 'WhatsApp', 'https://wa.me/918000000000'], ['mail', 'Email', 'mailto:support@gowheels.in']].map(([ic, l, url]) => (
          <Card key={l} style={{ flex: 1, alignItems: 'center' }} pad={14} gap={8} onPress={() => Linking.openURL(url).catch(() => {})}>
            <Tile icon={ic as 'phone'} />
            <Txt size={13} weight="medium">{l}</Txt>
          </Card>
        ))}
      </Row>
      {next && v && (
        <Pressable onPress={() => router.push(`/trip/${next.id}`)}>
          <GradientBox colors={gradients.tint} style={{ borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Photo type={v.type} uri={v.photos?.[0]} w={52} h={44} radius={10} />
            <View style={{ flex: 1 }}>
              <Txt size={14} weight="semibold">{`Need help with ${next.id}?`}</Txt>
              <Txt size={12} color={colors.muted}>{v.name}</Txt>
            </View>
            <Icon name="chevron-right" size={18} color={colors.light} />
          </GradientBox>
        </Pressable>
      )}
      <Pressable onPress={() => Linking.openURL('tel:+918000000000').catch(() => {})}>
        <GradientBox colors={gradients.red} style={{ borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderWidth: 1, borderColor: '#FECACA' }}>
          <Icon name="alert-triangle" size={20} color={colors.red} />
          <Txt size={15} weight="semibold" color={colors.red}>Roadside assistance / SOS</Txt>
        </GradientBox>
      </Pressable>
      <Txt size={13} weight="medium" color={colors.muted}>Popular questions</Txt>
      <ListGroup
        items={faqs
          .filter((f) => f.toLowerCase().includes(q.toLowerCase()))
          .map((f) => ({ label: f, sub: open === f ? ANSWERS[f] : undefined, onPress: () => setOpen(open === f ? null : f), right: <Icon name={open === f ? 'chevron-up' : 'chevron-down'} size={18} color={colors.light} /> }))}
      />
    </Screen>
  );
}
