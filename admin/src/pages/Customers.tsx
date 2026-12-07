import { useMemo, useState } from 'react';
import { getBookingBundle, getListings } from '../lib/data';
import { day, dt, rupees } from '../lib/format';
import { errMsg, supabase } from '../lib/supabase';
import type { Profile } from '../types';
import { Avatar, Badge, bookingTone, DocTile, Drawer, Empty, KV, Notice, Spinner, Toggle, useData, useToast } from '../ui';

const docCount = (p: Profile) => [p.docs?.dlFront, p.docs?.dlBack, p.docs?.idProof].filter((x) => x && x !== 'demo').length;

export default function Customers() {
  const { data, loading, error, reload } = useData(async () => ({ ...(await getBookingBundle()), listings: await getListings() }));
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const list = useMemo(() => {
    if (!data) return [];
    const s = q.trim().toLowerCase();
    return data.profiles.filter((p) => !s || [p.name, p.email, p.phone].some((x) => x?.toLowerCase().includes(s)));
  }, [data, q]);
  if (loading && !data) return <Spinner />;
  if (error) return <Notice tone="red">{error}</Notice>;
  if (!data) return null;
  const open = data.profiles.find((p) => p.id === openId);
  return (
    <>
      <div className="page-head">
        <div className="grow"><h1>Customers</h1><div className="sub">{data.profiles.length} accounts</div></div>
        <input className="input search" placeholder="Search name, email, phone" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="card flush">
        {list.length === 0 ? <Empty icon="👤" title="No customers found" /> : (
          <table>
            <thead><tr><th>Customer</th><th>Phone</th><th>Documents</th><th className="hide-sm">Bookings</th><th className="hide-sm">Joined</th></tr></thead>
            <tbody>
              {list.map((p) => {
                const n = docCount(p);
                const trips = data.bookings.filter((b) => b.user_id === p.id).length;
                return (
                  <tr key={p.id} className="click" onClick={() => setOpenId(p.id)}>
                    <td><div className="row"><Avatar name={p.name} /><div><div className="bold">{p.name || '—'} {p.is_admin && <Badge label="Admin" tone="blue" />}</div><div className="small muted">{p.email}</div></div></div></td>
                    <td>{p.phone ? `+91 ${p.phone}` : <span className="muted">—</span>}</td>
                    <td><Badge label={`${n} of 3`} tone={n === 3 ? 'green' : n ? 'orange' : 'gray'} /></td>
                    <td className="hide-sm">{trips}</td>
                    <td className="hide-sm">{day(p.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {open && <CustomerDrawer p={open} data={data} onClose={() => setOpenId(null)} onSaved={reload} />}
    </>
  );
}

function CustomerDrawer({ p, data, onClose, onSaved }: { p: Profile; data: Awaited<ReturnType<typeof getBookingBundle>> & { listings: Awaited<ReturnType<typeof getListings>> }; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [err, setErr] = useState('');
  const bookings = data.bookings.filter((b) => b.user_id === p.id);
  const listings = data.listings.filter((l) => l.owner_id === p.id);
  const spent = bookings.filter((b) => b.status !== 'cancelled').reduce((s, b) => s + b.total - b.deposit, 0);
  const setAdmin = async (v: boolean) => {
    if (!v && !confirm('Remove admin access for this person?')) return;
    const { error } = await supabase.from('profiles').update({ is_admin: v }).eq('id', p.id);
    if (error) return setErr(errMsg(error));
    toast(v ? 'Admin access given' : 'Admin access removed');
    onSaved();
  };
  return (
    <Drawer title={p.name || 'Customer'} sub={p.email} onClose={onClose}>
      <div className="card col">
        <KV k="Phone" v={p.phone ? <a href={`tel:+91${p.phone.replace(/\s/g, '')}`}>+91 {p.phone}</a> : '—'} />
        <KV k="Date of birth" v={p.dob || '—'} />
        <KV k="Gender" v={p.gender || '—'} />
        <KV k="Emergency contact" v={p.emergency || '—'} />
        <KV k="Joined" v={day(p.created_at)} />
        <KV k="Total spent" v={rupees(spent)} />
        {p.payout && <KV k="Payout" v={p.payout.mode === 'UPI' ? `UPI · ${p.payout.upi}` : `Bank · ${p.payout.acc ? '••' + p.payout.acc.slice(-4) : '—'} · ${p.payout.ifsc || ''}`} />}
        <div className="divider" />
        <div className="row"><div className="grow"><div className="bold">Admin access</div><div className="small muted">Can open this admin panel</div></div><Toggle on={p.is_admin} onChange={setAdmin} /></div>
      </div>
      <div className="col"><h3>Documents</h3>
        <div className="docs">
          <DocTile label="Licence – front" path={p.docs?.dlFront} />
          <DocTile label="Licence – back" path={p.docs?.dlBack} />
          <DocTile label="ID proof" path={p.docs?.idProof} />
        </div>
      </div>
      <div className="col"><h3>Bookings ({bookings.length})</h3>
        {bookings.length === 0 ? <div className="muted small">No bookings yet.</div> : bookings.map((b) => (
          <div key={b.id} className="row card" style={{ padding: 12 }}>
            <div className="grow"><div className="bold">{b.id} · {data.vehicles[b.vehicle_id]?.name ?? b.vehicle_id}</div><div className="small muted">{dt(b.pickup)} → {dt(b.dropoff)}</div></div>
            <div style={{ textAlign: 'right' }}><div className="bold">{rupees(b.total)}</div><Badge label={bookingTone[b.status][0]} tone={bookingTone[b.status][1]} /></div>
          </div>
        ))}
      </div>
      {listings.length > 0 && <div className="col"><h3>Host listings ({listings.length})</h3>{listings.map((l) => <div key={l.id} className="row small"><span className="grow">{l.brand} {l.model} {l.year}</span><Badge label={l.status} tone={l.status === 'live' ? 'green' : l.status === 'review' ? 'orange' : 'red'} /></div>)}</div>}
      {err && <Notice tone="red">{err}</Notice>}
    </Drawer>
  );
}
