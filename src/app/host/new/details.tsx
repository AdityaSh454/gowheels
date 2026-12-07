// H1 · List your vehicle — details
import { View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Chip, Field, Footer, Row, Screen, Segmented, Stepper, TopBar, Txt } from '../../../components/ui';
import { useApp } from '../../../store/AppStore';
import { colors } from '../../../theme';

const FUELS = ['Petrol', 'Diesel', 'Electric', 'CNG'];

export default function HostDetails() {
  const { draft, setDraft } = useApp();
  const set = (p: Partial<typeof draft>) => setDraft({ ...draft, ...p });
  const ok = !!draft.brand.trim() && !!draft.model.trim() && draft.year.length === 4 && draft.reg.trim().length >= 6;
  return (
    <Screen
      footer={
        <Footer>
          <Btn label="Save draft" kind="secondary" style={{ flex: 1 }} onPress={() => router.back()} />
          <Btn label="Next" icon="arrow-right" iconRight style={{ flex: 1 }} onPress={() => ok && router.push('/host/new/photos')} />
        </Footer>
      }
    >
      <TopBar title="List your vehicle" />
      <Stepper step={1} label="Vehicle details" />
      <View style={{ gap: 8 }}>
        <Txt size={13} weight="medium" color={colors.muted}>Vehicle type</Txt>
        <Segmented options={['Car', 'Bike'] as const} value={draft.type === 'car' ? 'Car' : 'Bike'} onChange={(t) => set({ type: t === 'Car' ? 'car' : 'bike' })} icons={{ Car: 'car', Bike: 'bike' }} />
      </View>
      <Row gap={12} center={false}>
        <View style={{ flex: 1 }}><Field label="Brand" value={draft.brand} onChangeText={(brand) => set({ brand })} placeholder="Hyundai" /></View>
        <View style={{ flex: 1 }}><Field label="Model" value={draft.model} onChangeText={(model) => set({ model })} placeholder="Creta" /></View>
      </Row>
      <Field label="Year" value={draft.year} onChangeText={(year) => set({ year: year.replace(/\D/g, '') })} keyboardType="number-pad" maxLength={4} placeholder="2024" />
      <View style={{ gap: 8 }}>
        <Txt size={13} weight="medium" color={colors.muted}>Fuel</Txt>
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          {FUELS.map((f) => <Chip key={f} label={f} on={draft.fuel === f} onPress={() => set({ fuel: f })} />)}
        </Row>
      </View>
      <View style={{ gap: 8 }}>
        <Txt size={13} weight="medium" color={colors.muted}>Transmission</Txt>
        <Segmented options={['Manual', 'Automatic'] as const} value={draft.transmission} onChange={(transmission) => set({ transmission })} />
      </View>
      <Field label="Registration number" value={draft.reg} onChangeText={(reg) => set({ reg: reg.toUpperCase() })} placeholder="KA 01 AB 1234" />
    </Screen>
  );
}
