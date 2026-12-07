// B6 · Rate your trip
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Btn, Chip, Field, Icon, Photo, Screen, Spacer, TopBar, Txt } from '../../components/ui';
import { vehicleById } from '../../data/mock';
import { useApp } from '../../store/AppStore';
import { colors } from '../../theme';
import { dayMonth } from '../../utils/format';

const TAGS = ['Clean car', 'Smooth pickup', 'Great condition', 'Friendly host', 'Good value'];
const WORDS = ['', 'Poor', 'Okay', 'Good', 'Great!', 'Excellent!'];

export default function Rate() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, updateBooking } = useApp();
  const b = bookings.find((x) => x.id === id);
  const [stars, setStars] = useState(4);
  const [tags, setTags] = useState<string[]>(['Clean car', 'Smooth pickup']);
  const [text, setText] = useState('');
  if (!b) return null;
  const v = vehicleById(b.vehicleId)!;
  const done = () => router.back();
  return (
    <Screen contentStyle={{ alignItems: 'center', paddingBottom: 28 }}>
      <View style={{ alignSelf: 'stretch' }}>
        <TopBar icon="x" right={<Pressable onPress={done}><Txt size={14} weight="semibold" color={colors.muted}>Skip</Txt></Pressable>} />
      </View>
      <Photo type={v.type} uri={v.photos?.[0]} w={128} h={92} radius={20} />
      <Txt size={24} weight="bold">How was your trip?</Txt>
      <Txt size={14} color={colors.muted} center>{`${v.name} · ${dayMonth(b.pickup)} – ${dayMonth(b.dropoff)}${v.host ? ` · Hosted by ${v.host}` : ''}`}</Txt>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[1, 2, 3, 4, 5].map((s) => (
          <Pressable key={s} onPress={() => setStars(s)}>
            <Icon name={s <= stars ? 'star-fill' : 'star'} size={38} color={s <= stars ? colors.amber : '#D1D5DB'} />
          </Pressable>
        ))}
      </View>
      <Txt size={15} weight="semibold" color={colors.orange}>{WORDS[stars]}</Txt>
      <View style={{ alignSelf: 'stretch', gap: 10 }}>
        <Txt size={15} weight="semibold">What went well?</Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TAGS.map((t) => <Chip key={t} label={t} on={tags.includes(t)} onPress={() => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])} />)}
        </View>
      </View>
      <View style={{ alignSelf: 'stretch' }}>
        <Field placeholder="Share more about your trip (optional)" value={text} onChangeText={setText} multiline height={96} />
      </View>
      <Spacer />
      <Btn label="Submit review" style={{ alignSelf: 'stretch' }} onPress={() => { updateBooking(b.id, { rated: true, rating: stars, review: [tags.join(', '), text.trim()].filter(Boolean).join(' · ') }).catch(() => {}); done(); }} />
    </Screen>
  );
}
