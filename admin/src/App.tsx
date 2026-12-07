import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { configured, supabase } from './lib/supabase';
import { Spinner, ToastProvider } from './ui';
import { LogoMark, Wordmark } from './Logo';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Bookings from './pages/Bookings';
import Listings from './pages/Listings';
import Customers from './pages/Customers';
import Fleet from './pages/Fleet';
import Hubs from './pages/Hubs';

const PAGES = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'bookings', label: 'Bookings', icon: '🗓' },
  { id: 'listings', label: 'Host listings', icon: '🔑' },
  { id: 'customers', label: 'Customers', icon: '👤' },
  { id: 'fleet', label: 'Fleet', icon: '🚗' },
  { id: 'hubs', label: 'Hubs', icon: '📍' },
] as const;
type PageId = (typeof PAGES)[number]['id'];

const fromHash = (): PageId => {
  const h = window.location.hash.replace('#/', '') as PageId;
  return PAGES.some((p) => p.id === h) ? h : 'dashboard';
};

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState<{ name: string; ok: boolean } | null>(null);
  const [page, setPage] = useState<PageId>(fromHash);
  const [pending, setPending] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    const onHash = () => setPage(fromHash());
    window.addEventListener('hashchange', onHash);
    return () => { data.subscription.unsubscribe(); window.removeEventListener('hashchange', onHash); };
  }, []);

  useEffect(() => {
    if (!session) { setAdmin(null); return; }
    supabase.from('profiles').select('name,is_admin').eq('id', session.user.id).maybeSingle().then(({ data }) => {
      setAdmin({ name: data?.name || session.user.email || 'Admin', ok: !!data?.is_admin });
    });
  }, [session]);

  const refreshPending = () => {
    supabase.from('listings').select('id', { count: 'exact', head: true }).eq('status', 'review').then(({ count }) => setPending(count ?? 0));
  };
  useEffect(() => { if (admin?.ok) refreshPending(); }, [admin?.ok, page]);

  const go = (p: PageId) => { window.location.hash = `#/${p}`; setPage(p); };

  if (!configured) {
    return (
      <div className="login"><div className="card">
        <h1>Setup needed</h1>
        <p className="muted">The admin panel reads your Supabase keys from the <b>.env</b> file in the <b>gowheels</b> folder (same file as the mobile app).</p>
        <pre className="notice n-blue" style={{ whiteSpace: 'pre-wrap' }}>EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co{'\n'}EXPO_PUBLIC_SUPABASE_ANON_KEY=...</pre>
        <p className="muted small">Then stop (Ctrl + C) and run <b>npm run dev</b> again.</p>
      </div></div>
    );
  }
  if (!ready || (session && !admin)) return <Spinner />;
  if (!session) return <Login />;
  if (!admin?.ok) {
    return (
      <div className="login"><div className="card">
        <h1>Not an admin yet</h1>
        <p className="muted">You are logged in as <b>{session.user.email}</b>, but this account is not an admin.</p>
        <p className="muted small">In Supabase → SQL Editor run <b>supabase/admin.sql</b> with your email in the last part, then reload this page.</p>
        <button className="btn" onClick={() => supabase.auth.signOut()}>Log out</button>
      </div></div>
    );
  }

  return (
    <ToastProvider>
      <div className="layout">
        <aside className="sidebar">
          <div className="brand"><LogoMark size={34} /><Wordmark size={18} /><span className="badge b-blue">Admin</span></div>
          {PAGES.map((p) => (
            <button key={p.id} className={`nav ${page === p.id ? 'on' : ''}`} onClick={() => go(p.id)}>
              <span style={{ width: 20, textAlign: 'center' }}>{p.icon}</span>{p.label}
              {p.id === 'listings' && pending > 0 && <span className="count">{pending}</span>}
            </button>
          ))}
          <div className="foot">
            <div className="row" style={{ padding: '4px 8px' }}>
              <div className="grow"><div className="bold ellipsis">{admin.name}</div><div className="small muted ellipsis">{session.user.email}</div></div>
            </div>
            <button className="nav" onClick={() => supabase.auth.signOut()}>↩ Log out</button>
          </div>
        </aside>
        <main className="main">
          {page === 'dashboard' && <Dashboard go={go} />}
          {page === 'bookings' && <Bookings />}
          {page === 'listings' && <Listings onChange={refreshPending} />}
          {page === 'customers' && <Customers />}
          {page === 'fleet' && <Fleet />}
          {page === 'hubs' && <Hubs />}
        </main>
      </div>
    </ToastProvider>
  );
}
