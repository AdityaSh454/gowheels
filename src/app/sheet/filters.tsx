// S6 · Filters (bottom sheet)
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Chip, Row, Segmented, Sheet, Toggle, Txt } from '../../components/ui';
import { vehicles } from '../../data/mock';
import { Filters, useApp } from '../../store/AppStore';
import { colors } from '../../theme';
import { rupees } from '../../utils/format';

const PRICE_STEPS = [0, 500, 1000, 1500, 2000, 3000, 5000];
const defaults: Filters = { types: [], transmission: 'Any', fuel: [], seats: 'Any', topRated: false, minPrice: 0, maxPrice: 5000 };

export default function FiltersSheet() {
  const { filters, setFilters, vehicleType, hubId } = useApp();
  const [f, setF] = useState<Filters>(filters);
  const cats = Array.from(new Set(vehicles.filter((v) => v.type === vehicleType).map((v) => v.category)));
  const toggle = (key: 'types' | 'fuel', val: string) => setF({ ...f, [key]: f[key].includes(val) ? f[key].filter((x) => x !== val) : [...f[key], val] });
  const count = vehicles.filter(
    (v) =>
      v.type === vehicleType && v.hubId === hubId &&
      (!f.types.length || f.types.includes(v.category)) &&
      (f.transmission === 'Any' || v.transmission === f.transmission) &&
      (!f.fuel.length || f.fuel.includes(v.fuel)) &&
      (f.seats === 'Any' || v.seats >= Number(f.seats.replace('+', ''))) &&
      (!f.topRated || v.rating >= 4.5) &&
      v.pricePerDay >= f.minPrice && v.pricePerDay <= f.maxPrice,
  ).length;

  return (
    <Sheet title="Filters" right={<Pressable onPress={() => setF(defaults)}><Txt size={14} weight="semibold" color={colors.accent}>Reset</Txt></Pressable>}>
      <Section title="Price per day" right={`${rupees(f.minPrice)} – ${rupees(f.maxPrice)}`}>
        <Txt size={12} color={colors.muted}>Minimum</Txt>
        <Wrap>{PRICE_STEPS.slice(0, -1).map((p) => <Chip key={p} label={rupees(p)} on={f.minPrice === p} onPress={() => setF({ ...f, minPrice: p, maxPrice: Math.max(f.maxPrice, p + 500) })} />)}</Wrap>
        <Txt size={12} color={colors.muted}>Maximum</Txt>
        <Wrap>{PRICE_STEPS.slice(1).map((p) => <Chip key={p} label={rupees(p)} on={f.maxPrice === p} onPress={() => setF({ ...f, maxPrice: p, minPrice: Math.min(f.minPrice, p - 500) })} />)}</Wrap>
      </Section>
      <Section title="Vehicle type">
        <Wrap>{cats.map((c) => <Chip key={c} label={c} on={f.types.includes(c)} onPress={() => toggle('types', c)} />)}</Wrap>
      </Section>
      <Section title="Transmission">
        <Segmented options={['Any', 'Manual', 'Automatic'] as const} value={f.transmission} onChange={(v) => setF({ ...f, transmission: v })} />
      </Section>
      <Section title="Fuel">
        <Wrap>{['Petrol', 'Diesel', 'Electric', 'CNG'].map((c) => <Chip key={c} label={c} on={f.fuel.includes(c)} onPress={() => toggle('fuel', c)} />)}</Wrap>
      </Section>
      {vehicleType === 'car' && (
        <Section title="Seats">
          <Segmented options={['Any', '4+', '5+', '7+'] as const} value={f.seats} onChange={(v) => setF({ ...f, seats: v })} />
        </Section>
      )}
      <Row gap={12}>
        <View style={{ flex: 1 }}>
          <Txt size={15} weight="semibold">Top-rated only</Txt>
          <Txt size={13} color={colors.muted}>4.5 ★ and above</Txt>
        </View>
        <Toggle value={f.topRated} onChange={(v) => setF({ ...f, topRated: v })} />
      </Row>
      <Btn label={`Show ${count} vehicle${count === 1 ? '' : 's'}`} onPress={() => { setFilters(f); router.back(); }} />
    </Sheet>
  );
}

function Section({ title, right, children }: { title: string; right?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Txt size={15} weight="semibold">{title}</Txt>
        {!!right && <Txt size={14} weight="medium" color={colors.ink}>{right}</Txt>}
      </Row>
      {children}
    </View>
  );
}

function Wrap({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
}
