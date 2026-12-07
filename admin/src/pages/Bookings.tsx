import { useMemo, useState } from 'react';
import { getBookingBundle } from '../lib/data';
import { dt, rupees } from '../lib/format';
import { callFn, errMsg, supabase } from '../lib/supabase';
import type { Booking } from '../types';
import { Avatar, Badge, bookingTone, DocTile, Drawer, Empty, KV, Modal, Notice, Spinner, Tabs, useData, useToast } from '../ui';

const TABS = ['All', 'Upcoming', 'On trip', 'Completed', 'Cancelled'] as const;
const STATUS: Record<(typeof TABS)[number], Booking['status'] | null> = { All: null, Upcoming: 'confirmed', 'On trip': 'ongoing', Completed: 'completed', Cancelled: 'cancelled' };

export default function Bookings() {
  const { data, loading, error, reload } = useData(getBookingBundle);
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const list = useMemo(() => {
    if (!data) return [];
    const s = q.trim().toLowerCase();
    return data.bookings
      .filter((b) => !STATUS[tab] || b.status === STATUS[tab])
      .filter((b) => !s || [b.id, data.people[b.user_id]?.name, data.people[b.user_id]?.email, data.people[b.user_id]?.phone, data.vehicles[b.vehicle_id]?.name].some((x) => x?.toLowerCase().includes(s)));
  }, [data, tab, q]);

  if (loading && !data) return <Spinner />;
  if (error) return <Notice tone="red">{error}</Notice>;
  if (!data) return null;
  const counts = Object.fromEntries(TABS.map((t) => [t, data.bookings.filter((b) => !STATUS[t] || b.status === STATUS[t]).length]));
  const open = data.bookings.find((b) => b.id === openId);

  return (
    <>
      <div className="page-head">
        <div className="grow"><h1>Bookings</h1><div className="sub">{data.bookings.length} bookings</div></div>
        <input className="input search" placeholder="Search ID, customer, phone, vehicle" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn" onClick={reload}>↻ Refresh</button>
      </div>
      <Tabs options={TABS} value={tab} onChange={setTab} counts={counts} />
      <div className="card flush">
        {list.length === 0 ? <Empty icon="🗓" title="No bookings here" sub={q ? 'Try a different search.' : undefined} /> : (
          <table>
            <thead><tr><th>Booking</th><th>Customer</th><th>Vehicle</th><th className="hide-sm">Pickup</th><th className="hide-sm">Return</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {list.map((b) => {
                const p = data.people[b.user_id];
                return (
                  <tr key={b.id} className="click" onClick={() => setOpenId(b.id)}>
                    <td className="bold">{b.id}</td>
                    <td><div className="row"><Avatar name={p?.name} /><div><div className="bold">{p?.name || '—'}</div><div className="small muted">{p?.phone ? `+91 ${p.phone}` : p?.email}</div></div></div></td>
                    <td>{data.vehicles[b.vehicle_id]?.name ?? b.vehicle_id}<div className="small muted">{data.hubs[b.hub_id]?.name}</div></td>
                    <td className="hide-sm">{dt(b.pickup)}</td>
                    <td className="hide-sm">{dt(b.dropoff)}</td>
                    <td className="bold">{rupees(b.total)}</td>
                    <td><Badge label={bookingTone[b.status][0]} tone={bookingTone[b.status][1]} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {open && <BookingDrawer b={open} data={data} onClose={() => setOpenId(null)} onSaved={reload} />}
    </>
  );
}

function BookingDrawer({ b, data, onClose, onSaved }: { b: Booking; data: Awaited<ReturnType<typeof getBookingBundle>>; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const p = data.people[b.user_id];
  const v = data.vehicles[b.vehicle_id];
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [refund, setRefund] = useState(String(b.total));
  const [reason, setReason] = useState('Cancelled by GoWheels');

  const refundViaRazorpay = async () => {
    setBusy(true);
    setErr('');
    try {
      const out = await callFn<{ refund_id: string | null }>('refund-payment', { booking_id: b.id, amount: Number(refund) || 0, reason });
      toast(out.refund_id ? `Refund started · ${out.refund_id}` : 'Booking cancelled');
      setCancelOpen(false);
      onSaved();
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setBusy(false);
    }
  };
  const update = async (patch: Partial<Booking>, msg: string) => {
    setBusy(true);
    setErr('');
    const { error } = await supabase.from('bookings').update(patch).eq('id', b.id);
    setBusy(false);
    if (error) return setErr(errMsg(error));
    toast(msg);
    setCancelOpen(false);
    onSaved();
  };
  return (
    <Drawer title={b.id} sub={`Booked ${dt(b.booked_at)} · ${b.paid_via || 'Paid'}`} onClose={onClose}>
      <div className="row"><Badge label={bookingTone[b.status][0]} tone={bookingTone[b.status][1]} />{b.coupon && <Badge label={`Coupon ${b.coupon}`} tone="blue" />}</div>
      <div className="card col">
        <h3>Trip</h3>
        <KV k="Vehicle" v={`${v?.name ?? b.vehicle_id}${v?.reg ? ` · ${v.reg}` : ''}`} />
        <KV k="Hub" v={data.hubs[b.hub_id]?.name ?? b.hub_id} />
        <KV k="Pickup" v={dt(b.pickup)} />
        <KV k="Return" v={dt(b.dropoff)} />
        {v?.host_name && <KV k="Host" v={v.host_name} />}
      </div>
      <div className="card col">
        <h3>Payment</h3>
        <KV k="Rent" v={rupees(b.rent)} />
        {b.discount > 0 && <KV k="Discount" v={`– ${rupees(b.discount)}`} />}
        <KV k="Taxes (GST 18%)" v={rupees(b.taxes)} />
        <KV k="Refundable deposit" v={rupees(b.deposit)} />
        <div className="divider" />
        <KV k="Total paid" v={rupees(b.total)} />
        {b.status === 'cancelled' && <KV k="Refund" v={rupees(b.refund)} />}
        {b.cancel_reason && <KV k="Cancel reason" v={b.cancel_reason} />}
        {b.payment_id && <KV k="Razorpay payment" v={<a href={`https://dashboard.razorpay.com/app/payments/${b.payment_id}`} target="_blank" rel="noreferrer">{b.payment_id} ↗</a>} />}
        {b.refund_id && <KV k="Refund ID" v={b.refund_id} />}
        {b.rating && <KV k="Rating" v={`${'★'.repeat(b.rating)} ${b.review ? `· ${b.review}` : ''}`} />}
      </div>
      <div className="card col">
        <div className="row"><Avatar name={p?.name} /><div className="grow"><h3>{p?.name || 'Customer'}</h3><div className="small muted">{p?.email}</div></div></div>
        <KV k="Phone" v={p?.phone ? <a href={`tel:+91${p.phone.replace(/\s/g, '')}`}>+91 {p.phone}</a> : '—'} />
        <KV k="Emergency contact" v={p?.emergency || '—'} />
        <div className="small muted bold" style={{ marginTop: 6 }}>Documents · check the original licence at pickup</div>
        <div className="docs">
          <DocTile label="Licence – front" path={p?.docs?.dlFront} />
          <DocTile label="Licence – back" path={p?.docs?.dlBack} />
          <DocTile label="ID proof" path={p?.docs?.idProof} />
        </div>
      </div>
      {err && <Notice tone="red">{err}</Notice>}
      <div className="row wrap">
        {b.status === 'confirmed' && <button className="btn primary" disabled={busy} onClick={() => update({ status: 'ongoing' }, 'Marked as picked up')}>✓ Mark picked up</button>}
        {b.status === 'ongoing' && <button className="btn green" disabled={busy} onClick={() => update({ status: 'completed' }, 'Trip completed')}>✓ Mark returned & completed</button>}
        {(b.status === 'confirmed' || b.status === 'ongoing') && <button className="btn red" disabled={busy} onClick={() => setCancelOpen(true)}>Cancel booking</button>}
        {b.status === 'cancelled' && b.payment_id && !b.refund_id && (b.refund ?? 0) > 0 && (
          <button className="btn primary" disabled={busy} onClick={() => { setRefund(String(b.refund)); setReason(b.cancel_reason || 'Cancelled by customer'); setCancelOpen(true); }}>Send {rupees(b.refund)} refund via Razorpay</button>
        )}
      </div>
      {cancelOpen && (
        <Modal title={b.status === 'cancelled' ? `Refund ${b.id}` : `Cancel ${b.id}?`} onClose={() => setCancelOpen(false)}>
          <label className="f">Refund amount (₹)<input className="input" inputMode="numeric" value={refund} onChange={(e) => setRefund(e.target.value.replace(/\D/g, ''))} /></label>
          <label className="f">Reason<input className="input" value={reason} onChange={(e) => setReason(e.target.value)} /></label>
          {b.payment_id
            ? <Notice tone="green">{rupees(Number(refund))} will be refunded to the customer’s {b.paid_via || 'payment method'} through Razorpay (5–7 working days).</Notice>
            : <Notice tone="orange">This booking was not paid through Razorpay — send {rupees(Number(refund))} to the customer manually.</Notice>}
          {err && <Notice tone="red">{err}</Notice>}
          <div className="row"><button className="btn grow" onClick={() => setCancelOpen(false)}>Keep booking</button><button className="btn red solid grow" disabled={busy} onClick={() => (b.payment_id ? refundViaRazorpay() : update({ status: 'cancelled', refund: Number(refund) || 0, cancel_reason: reason }, 'Booking cancelled'))}>{b.status === 'cancelled' ? 'Send refund' : 'Cancel booking'}</button></div>
        </Modal>
      )}
    </Drawer>
  );
}
