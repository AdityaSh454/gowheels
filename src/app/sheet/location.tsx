// S4 · Select city & hub (bottom sheet)
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Chip, Field, Radio, Sheet, Tile, Txt } from '../../components/ui';
import { cities, hubs } from '../../data/mock';
import { useApp } from '../../store/AppStore';
import { colors, gradients } from '../../theme';

export default function LocationSheet() {
  const { city, setCity, hubId, setHubId } = useApp();
  const [sel, setSel] = useState(hubId);
  const [q, setQ] = useState('');
  const list = hubs.filter((h) => (h.name + h.area).toLowerCase().includes(q.toLowerCase()));
  return (
    <Sheet title="Pickup location">
      <Field icon="search" placeholder="Search area or hub" value={q} onChangeText={setQ} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {cities.map((c) => <Chip key={c} label={c} on={c === city} onPress={() => setCity(c)} />)}
      </ScrollView>
      <Txt size={13} weight="medium" color={colors.muted}>{`Hubs in ${city}`}</Txt>
      {city !== 'Bengaluru' ? (
        <Txt size={14} color={colors.muted}>{`We’re launching in ${city} soon. Choose Bengaluru to book now.`}</Txt>
      ) : (
        <View style={{ gap: 8 }}>
          {list.map((h) => {
            const on = h.id === sel;
            return (
              <Pressable key={h.id} onPress={() => setSel(h.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, backgroundColor: on ? colors.accentLight : 'transparent', borderWidth: 1, borderColor: on ? '#C7D2FE' : 'transparent' }}>
                <Tile icon="map-pin" grad={on ? gradients.primary : gradients.tint} color={on ? colors.white : colors.ink} />
                <View style={{ flex: 1 }}>
                  <Txt size={15} weight="semibold">{h.name}</Txt>
                  <Txt size={12} color={colors.muted}>{`${h.area} · ${h.timings} · ${h.vehicles} vehicles`}</Txt>
                </View>
                <Radio on={on} />
              </Pressable>
            );
          })}
        </View>
      )}
      <Btn
        label="Confirm location"
        disabled={city !== 'Bengaluru'}
        onPress={() => {
          setHubId(sel);
          router.back();
        }}
      />
    </Sheet>
  );
}
