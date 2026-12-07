import { getBookingBundle, getListings } from '../lib/data';
import { day, dt, rupees } from '../lib/format';
import { Avatar, Badge, bookingTone, Empty, Notice, Spinner, useData } from '../ui';

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export default function Dashboard({ go }: { go: (p: 'bookings' | 'listings' | 'customers') => void }) {
  const { data, loading, error } = useData(async () => ({ ...(await getBookingBundle()), listings: await getListings() }));
  if (loading && !data) return <Spinner />;
  if (error) return <Notice tone="red">{error}</Notice>;
  if (!data) return null;
  const { bookings, people, vehicles, listings, profiles } = data;
  const now = new Date();
  const active = bookings.filter((b) => b.status !== 'cancelled');
  const pickupsToday = bookings.filter((b) => b.status === 'confirmed' && sameDay(new Date(b.pickup), now));
  const returnsToday = bookings.filter((b) => b.status === 'ongoing' && sameDay(new Date(b.dropoff), now));
  const onTrip = bookings.filter((b) => b.status === 'ongoing');
  const pending = listings.filter((l) => l.status === 'review');
  const monthRevenue = active.filter((b) => new Date(b.booked_at).getMonth() === now.getMonth() && new Date(b.booked_at).getFullYear() === now.getFullYear()).reduce((s, b) => s + b.total - b.deposit, 0);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setDate(d.getDate() - (6 - i)); return d; });
  const perDay = days.map((d) => active.filter((b) => sameDay(new Date(b.booked_at), d)).reduce((s, b) => s + b.total - b.deposit, 0));
  const max = Math.max(...perDay, 1);

  const stats = [
    { i: '🚗', label: 'Pickups today', v: pickupsToday.length, sub: `${returnsToday.length} returns today` },
    { i: '🛣', label: 'On trip now', v: onTrip.length, sub: `${active.length} active booking${active.length === 1 ? '' : 's'}` },
    { i: '🔑', label: 'Listings to review', v: pending.length, sub: 'Host vehicles', onClick: () => go('listings') },
    { i: '₹', label: 'Revenue this month', v: rupees(monthRevenue), sub: 'excl. deposits' },
    { i: '👤', label: 'Customers', v: profiles.length, sub: `${Object.keys(vehicles).length} vehicles` },
  ];
  return (
    <>
      <div className="page-head"><div><h1>Dashboard</h1><div className="sub">{day(now.toISOString())} · overview of GoWheels</div></div></div>
      {pending.length > 0 && (
        <div className="notice n-orange row" style={{ cursor: 'pointer' }} onClick={() => go('listings')}>
          <span className="grow"><b>{pending.length} host listing{pending.length > 1 ? 's' : ''}</b> waiting for your approval.</span><b>Review →</b>
        </div>
      )}
      <div className="grid stats">
        {stats.map((s) => (
          <div key={s.label} className="card stat" style={s.onClick ? { cursor: 'pointer' } : undefined} onClick={s.onClick}>
            <div className="row"><div className="i">{s.i}</div><span className="muted">{s.label}</span></div>
            <div className="v">{s.v}</div>
            <div className="small muted">{s.sub}</div>
          </div>
        ))}
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))' }}>
        <div className="card col" style={{ gap: 10 }}>
          <div className="row between"><h3>Bookings revenue · last 7 days</h3><span className="muted small">{rupees(perDay.reduce((a, b) => a + b, 0))}</span></div>
          <div className="bar">
            {perDay.map((v, i) => (
              <div key={i} title={rupees(v)}>
                <span className="small muted">{v ? rupees(v) : ''}</span>
                <i style={{ height: `${(v / max) * 100}%` }} />
                <span className="small muted">{days[i].toLocaleDateString('en-IN', { weekday: 'short' })}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card col" style={{ gap: 10 }}>
          <h3>Today’s pickups</h3>
          {pickupsToday.length === 0 ? <Empty icon="🌤" title="No pickups today" /> : pickupsToday.map((b) => (
            <div key={b.id} className="row">
              <Avatar name={people[b.user_id]?.name} />
              <div className="grow"><div className="bold">{people[b.user_id]?.name || 'Customer'} · {vehicles[b.vehicle_id]?.name}</div><div className="small muted">{dt(b.pickup)} · {b.id}</div></div>
              <span className="small muted">{people[b.user_id]?.phone ? `+91 ${people[b.user_id].phone}` : ''}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card flush">
        <div className="row between" style={{ padding: '16px 16px 8px' }}><h3>Recent bookings</h3><button className="btn small" onClick={() => go('bookings')}>View all</button></div>
        {bookings.length === 0 ? <Empty title="No bookings yet" sub="Bookings made in the app will show here." /> : (
          <table>
            <thead><tr><th>Booking</th><th>Customer</th><th className="hide-sm">Vehicle</th><th className="hide-sm">Pickup</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {bookings.slice(0, 8).map((b) => (
                <tr key={b.id}>
                  <td className="bold">{b.id}</td>
                  <td>{people[b.user_id]?.name || people[b.user_id]?.email || '—'}</td>
                  <td className="hide-sm">{vehicles[b.vehicle_id]?.name ?? b.vehicle_id}</td>
                  <td className="hide-sm">{dt(b.pickup)}</td>
                  <td>{rupees(b.total)}</td>
                  <td><Badge label={bookingTone[b.status][0]} tone={bookingTone[b.status][1]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
