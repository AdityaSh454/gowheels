// S8 · Saved vehicles
import { router } from 'expo-router';
import { View } from 'react-native';
import { Btn, EmptyState, Screen, TopBar, Txt } from '../components/ui';
import { VehicleCard } from '../components/vehicle';
import { vehicles } from '../data/mock';
import { useApp } from '../store/AppStore';
import { colors } from '../theme';

export default function Saved() {
  const { saved, toggleSaved } = useApp();
  const list = vehicles.filter((v) => saved.includes(v.id));
  const rows: (typeof list)[] = [];
  for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2));
  return (
    <Screen contentStyle={{ gap: 12 }}>
      <TopBar title="Saved vehicles" />
      {list.length === 0 ? (
        <EmptyState icon="heart" title="Nothing saved yet" sub="Tap the heart on any vehicle to save it here.">
          <Btn label="Browse vehicles" onPress={() => router.navigate('/home')} style={{ alignSelf: 'stretch' }} />
        </EmptyState>
      ) : (
        <>
          <Txt size={14} color={colors.muted}>{`${list.length} vehicle${list.length > 1 ? 's' : ''} saved`}</Txt>
          {rows.map((r, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
              {r.map((v) => <VehicleCard key={v.id} v={v} saved onToggleSave={() => toggleSaved(v.id)} />)}
              {r.length === 1 && <View style={{ flex: 1 }} />}
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}
