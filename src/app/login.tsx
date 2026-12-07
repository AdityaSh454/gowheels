// 01 · Log in / Sign up with email + password
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Field, GradientBox, Icon, Notice, Row, Screen, Segmented, Spacer, Txt } from '../components/ui';
import { useApp } from '../store/AppStore';
import { Logo } from '../components/logo';
import { colors, gradients } from '../theme';

export default function Login() {
  const { demo, signIn, signUp } = useApp();
  const [mode, setMode] = useState<'Log in' | 'Sign up'>('Log in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const isSignup = mode === 'Sign up';
  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const valid = emailOk && password.length >= 6 && (!isSignup || name.trim().length >= 2);

  const submit = async () => {
    if (!valid || busy) return;
    setErr('');
    setInfo('');
    if (demo) return router.replace(isSignup ? '/create-profile' : '/home');
    setBusy(true);
    try {
      if (isSignup) {
        const needsConfirm = await signUp(name, email, password);
        if (needsConfirm) {
          setInfo('Account created! Check your email and tap the confirmation link, then log in.');
          setMode('Log in');
        } else router.replace('/create-profile');
      } else {
        await signIn(email, password);
        router.replace('/home');
      }
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen contentStyle={{ gap: 18, paddingTop: 40, paddingBottom: 32 }}>
      <Logo size={36} />
      <View style={{ gap: 10, paddingTop: 16 }}>
        <Txt size={30} weight="bold">{isSignup ? 'Create your account' : 'Welcome back'}</Txt>
        <Txt size={16} color={colors.muted}>{isSignup ? 'Rent cars & bikes, or list your own vehicle.' : 'Log in to book and manage your trips.'}</Txt>
      </View>
      <Segmented options={['Log in', 'Sign up'] as const} value={mode} onChange={(m) => { setMode(m); setErr(''); }} />
      {isSignup && <Field label="Full name" value={name} onChangeText={setName} placeholder="Your name" icon="user" />}
      <Field label="Email" value={email} onChangeText={(t) => setEmail(t.trim())} placeholder="you@email.com" keyboardType="email-address" icon="mail" />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder={isSignup ? 'At least 6 characters' : 'Your password'}
        icon="lock"
        secure={!show}
        right={<Pressable onPress={() => setShow(!show)} hitSlop={10}><Icon name={show ? 'eye-off' : 'eye'} size={18} color={colors.muted} /></Pressable>}
      />
      {!!err && <Notice icon="alert-circle" tone="red" text={err} />}
      {!!info && <Notice icon="mail" tone="green" text={info} />}
      <Btn label={busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'} disabled={!valid || busy} onPress={submit} />
      {demo && <Notice icon="info" text="Demo mode: backend not connected yet, any email & password works." />}
      <Spacer />
      <Txt size={13} color={colors.muted} center>By continuing, you agree to our Terms and Privacy Policy.</Txt>
    </Screen>
  );
}
