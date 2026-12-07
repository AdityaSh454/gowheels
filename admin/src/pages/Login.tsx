import { FormEvent, useState } from 'react';
import { errMsg, supabase } from '../lib/supabase';
import { Notice } from '../ui';
import { LogoMark, Wordmark } from '../Logo';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setErr(errMsg(error));
    setBusy(false);
  };
  return (
    <div className="login">
      <form className="card" onSubmit={submit}>
        <div className="row"><LogoMark size={36} /><Wordmark size={20} /><span className="badge b-blue">Admin</span></div>
        <div><h1>Welcome back</h1><div className="muted">Log in with your GoWheels account.</div></div>
        <label className="f">Email<input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoFocus /></label>
        <label className="f">Password<input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" /></label>
        {err && <Notice tone="red">{err}</Notice>}
        <button className="btn primary" disabled={busy || !email || password.length < 6}>{busy ? 'Logging in…' : 'Log in'}</button>
        <div className="small muted" style={{ textAlign: 'center' }}>Only accounts marked as admin can open the panel.</div>
      </form>
    </div>
  );
}
