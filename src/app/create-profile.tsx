// S3 · Create profile
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Checkbox, Field, Footer, GradientBox, Icon, Row, Screen, TopBar, Txt } from '../components/ui';
import { useApp } from '../store/AppStore';
import { colors, gradients } from '../theme';

export default function CreateProfile() {
  const { user, setUser } = useApp();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone.replace(/\D/g, ''));
  const [dob, setDob] = useState(user.dob);
  const [wa, setWa] = useState(true);
  // Name typed at sign-up arrives a moment later from the database
  useEffect(() => {
    if (user.name && !name) setName(user.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.name]);
  return (
    <Screen
      footer={
        <Footer>
          <Btn
            label="Continue"
            style={{ flex: 1 }}
            disabled={name.trim().length < 2 || phone.length !== 10}
            onPress={() => {
              setUser({ ...user, name: name.trim(), phone: `${phone.slice(0, 5)} ${phone.slice(5)}`, dob });
              router.replace('/home');
            }}
          />
        </Footer>
      }
    >
      <TopBar title="Create profile" />
      <Txt size={24} weight="bold">Tell us about you</Txt>
      <Txt size={15} color={colors.muted} style={{ marginTop: -8 }}>We use this for your bookings and invoices.</Txt>
      <Row gap={14}>
        <GradientBox colors={gradients.photo} horizontal={false} style={{ width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', overflow: 'visible' }}>
          <Icon name="user" size={30} color={colors.indigoSoft} />
          <GradientBox colors={gradients.primary} style={{ position: 'absolute', right: -2, bottom: -2, borderRadius: 14, padding: 6 }}>
            <Icon name="camera" size={14} color={colors.white} />
          </GradientBox>
        </GradientBox>
        <View>
          <Txt size={15} weight="semibold" color={colors.accent}>Add profile photo</Txt>
          <Txt size={13} color={colors.muted}>Optional</Txt>
        </View>
      </Row>
      <Field label="Full name" value={name} onChangeText={setName} placeholder="Your name" />
      <Field label="Mobile number" prefix="+91" value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, ''))} keyboardType="phone-pad" maxLength={10} placeholder="10-digit number" hint="Hub staff will call this number for pickup" />
      <Field label="Date of birth" icon="calendar" value={dob} onChangeText={setDob} placeholder="DD / MM / YYYY" />
      <Row gap={12}>
        <Checkbox on={wa} onPress={() => setWa(!wa)} />
        <Txt size={14} style={{ flex: 1 }}>Send me trip updates and offers on WhatsApp</Txt>
      </Row>
    </Screen>
  );
}
