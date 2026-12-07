// A4 · Personal details
import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Avatar, Btn, Field, Footer, Screen, Segmented, TopBar, Txt } from '../components/ui';
import { useApp } from '../store/AppStore';
import { colors } from '../theme';

export default function PersonalDetails() {
  const { user, setUser } = useApp();
  const [f, setF] = useState(user);
  const initials = f.name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  return (
    <Screen footer={<Footer><Btn label="Save changes" style={{ flex: 1 }} onPress={() => { setUser(f); router.back(); }} /></Footer>}>
      <TopBar title="Personal details" />
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Avatar initials={initials || 'U'} size={80} />
        <Txt size={14} weight="semibold" color={colors.accent}>Change photo</Txt>
      </View>
      <Field label="Full name" value={f.name} onChangeText={(name) => setF({ ...f, name })} />
      <Field label="Mobile number" prefix="+91" value={f.phone.replace(/\D/g, '')} keyboardType="phone-pad" maxLength={10} onChangeText={(t) => { const d = t.replace(/\D/g, ''); setF({ ...f, phone: d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d }); }} />
      <Field label="Email (used to log in)" value={f.email} editable={false} />
      <View style={{ gap: 8 }}>
        <Txt size={13} weight="medium" color={colors.muted}>Gender</Txt>
        <Segmented options={['Male', 'Female', 'Other'] as const} value={(f.gender as 'Male') || 'Male'} onChange={(gender) => setF({ ...f, gender })} />
      </View>
      <Field label="Emergency contact" value={f.emergency} onChangeText={(emergency) => setF({ ...f, emergency })} />
    </Screen>
  );
}
