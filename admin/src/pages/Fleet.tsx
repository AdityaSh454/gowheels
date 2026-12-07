import { useMemo, useState } from 'react';
import { byId, getHubs, getVehicles } from '../lib/data';
import { rupees } from '../lib/format';
import { errMsg, supabase } from '../lib/supabase';
import type { Vehicle } from '../types';
import { Badge, Drawer, Empty, Notice, Spinner, Tabs, Toggle, useData, useToast } from '../ui';

const CATS = { car: ['Hatchback', 'Sedan', 'SUV', 'MUV', 'Luxury'], bike: ['Scooter', 'Bike 150–200cc', 'Premium bike', 'Electric scooter'] };
const blank = (hub: string): Vehicle => ({
  id: '', name: '', type: 'car', category: 'Hatchback', year: new Date().getFullYear(), fuel: 'Petrol', transmission: 'Manual', seats: 5, reg: '',
  price_per_day: 1500, price_per_hour: 150, deposit: 2000, free_km_per_day: 300, extra_km: 10, rating: 0, trips: 0,
  hub_id: hub, host_name: null, tag: null, listing_id: null, active: true, photos: [],
});

export default function Fleet() {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useData(async () => ({ vehicles: await getVehicles(), hubs: await getHubs() }));
  const [type, setType] = useState<'All' | 'Cars' | 'Bikes'>('All');
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<{ v: Vehicle; isNew: boolean } | null>(null);
  const list = useMemo(() => {
    if (!data) return [];
    const s = q.trim().toLowerCase();
    return data.vehicles
      .filter((v) => type === 'All' || (type === 'Cars' ? v.type === 'car' : v.type === 'bike'))
      .filter((v) => !s || [v.name, v.reg, v.host_name, v.category].some((x) => x?.toLowerCase().includes(s)));
  }, [data, type, q]);
  if (loading && !data) return <Spinner />;
  if (error) return <Notice tone="red">{error}</Notice>;
  if (!data) return null;
  const hubs = byId(data.hubs);

  const setActive = async (v: Vehicle, active: boolean) => {
    setData({ ...data, vehicles: data.vehicles.map((x) => (x.id === v.id ? { ...x, active } : x)) });
    const { error } = await supabase.from('vehicles').update({ active }).eq('id', v.id);
    if (error) { toast(errMsg(error)); reload(); } else toast(active ? `${v.name} is bookable` : `${v.name} hidden from app`);
  };

  return (
    <>
      <div className="page-head">
        <div className="grow"><h1>Fleet</h1><div className="sub">{data.vehicles.filter((v) => v.active).length} active of {data.vehicles.length} vehicles</div></div>
        <input className="input search" placeholder="Search name, reg no., host" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn primary" onClick={() => setEdit({ v: blank(data.hubs[0]?.id ?? ''), isNew: true })}>+ Add vehicle</button>
      </div>
      <Tabs options={['All', 'Cars', 'Bikes'] as const} value={type} onChange={setType} />
      <div className="card flush">
        {list.length === 0 ? <Empty icon="🚗" title="No vehicles found" /> : (
          <table>
            <thead><tr><th>Vehicle</th><th className="hide-sm">Hub</th><th>Price</th><th className="hide-sm">Owner</th><th className="hide-sm">Trips</th><th>Bookable</th><th /></tr></thead>
            <tbody>
              {list.map((v) => (
                <tr key={v.id}>
                  <td>
                    <div className="row">
                      {v.photos?.[0] ? <img className="thumb" src={v.photos[0]} alt="" /> : <div className="thumb">{v.type === 'car' ? '🚗' : '🏍'}</div>}
                      <div><div className="bold">{v.name} {v.tag && <Badge label={v.tag} tone="blue" />}</div><div className="small muted">{v.reg} · {v.category} · {v.fuel} · {v.transmission}</div></div>
                    </div>
                  </td>
                  <td className="hide-sm">{hubs[v.hub_id]?.name ?? v.hub_id}</td>
                  <td className="bold">{rupees(v.price_per_day)}<span className="small muted">/day</span></td>
                  <td className="hide-sm">{v.listing_id ? <Badge label={`Host · ${v.host_name ?? ''}`} tone="orange" /> : <Badge label="GoWheels" />}</td>
                  <td className="hide-sm">{v.trips}</td>
                  <td><Toggle on={v.active} onChange={(a) => setActive(v, a)} /></td>
                  <td><button className="btn small" onClick={() => setEdit({ v, isNew: false })}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {edit && <VehicleForm initial={edit.v} isNew={edit.isNew} hubs={data.hubs} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
    </>
  );
}

function VehicleForm({ initial, isNew, hubs, onClose, onSaved }: { initial: Vehicle; isNew: boolean; hubs: { id: string; name: string }[]; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [v, setV] = useState<Vehicle>(initial);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const set = (p: Partial<Vehicle>) => setV({ ...v, ...p });
  const num = (k: keyof Vehicle) => ({ value: String(v[k] ?? ''), onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [k]: Number(e.target.value.replace(/[^\d.]/g, '')) || 0 } as Partial<Vehicle>) });

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setErr('');
    const list = Array.from(files);
    const { data: sess } = await supabase.auth.getSession();
    const folder = `${sess.session?.user.id}/fleet/${v.id || Date.now().toString(36)}`;
    const urls: string[] = [];
    try {
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      if (f.size > 5 * 1024 * 1024) { setErr(`${f.name} is bigger than 5 MB`); continue; }
      setBusy(`Uploading ${i + 1}/${list.length}…`);
      const path = `${folder}/${Date.now()}-${i}.${(f.name.split('.').pop() || 'jpg').toLowerCase()}`;
      const { error } = await supabase.storage.from('vehicle-photos').upload(path, f, { contentType: f.type || 'image/jpeg', upsert: true });
      if (error) { setErr(/Bucket not found/.test(error.message) ? 'Storage not set up — run storage.sql in Supabase.' : error.message); break; }
      urls.push(supabase.storage.from('vehicle-photos').getPublicUrl(path).data.publicUrl);
    }
    } catch (e) {
      setErr(errMsg(e));
    }
    setBusy('');
    setV((cur) => ({ ...cur, photos: [...(cur.photos ?? []), ...urls] }));
  };

  const save = async () => {
    if (!v.name.trim() || !v.reg.trim()) return setErr('Name and registration number are required.');
    if (v.price_per_day <= 0) return setErr('Price per day must be more than 0.');
    setBusy('Saving…');
    setErr('');
    const row = { ...v, id: isNew ? `${v.type === 'car' ? 'v' : 'b'}${Date.now().toString(36)}` : v.id, tag: v.tag?.trim() || null, host_name: v.host_name?.trim() || null };
    const { error } = isNew ? await supabase.from('vehicles').insert(row) : await supabase.from('vehicles').update(row).eq('id', v.id);
    setBusy('');
    if (error) return setErr(errMsg(error));
    toast(isNew ? 'Vehicle added' : 'Vehicle saved');
    onSaved();
  };

  const photos = v.photos ?? [];
  return (
    <Drawer title={isNew ? 'Add vehicle' : `Edit ${initial.name}`} sub={isNew ? 'GoWheels-owned vehicle' : v.id} onClose={onClose}>
      {v.listing_id && <Notice tone="orange">This is a host’s vehicle. If the host edits their listing, price & details here will be updated from the listing.</Notice>}
      <Tabs options={['car', 'bike'] as const} value={v.type} onChange={(type) => set({ type, category: CATS[type][0], seats: type === 'car' ? 5 : 2 })} />
      <label className="f">Vehicle name<input className="input" value={v.name} onChange={(e) => set({ name: e.target.value })} placeholder="Maruti Swift" /></label>
      <div className="form-grid">
        <label className="f">Category<select className="input" value={v.category} onChange={(e) => set({ category: e.target.value })}>{[...new Set([...CATS[v.type], v.category])].map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="f">Registration no.<input className="input" value={v.reg} onChange={(e) => set({ reg: e.target.value.toUpperCase() })} placeholder="KA 01 AB 1234" /></label>
        <label className="f">Year<input className="input" {...num('year')} /></label>
        <label className="f">Seats<input className="input" {...num('seats')} /></label>
        <label className="f">Fuel<select className="input" value={v.fuel} onChange={(e) => set({ fuel: e.target.value })}>{['Petrol', 'Diesel', 'Electric', 'CNG'].map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="f">Transmission<select className="input" value={v.transmission} onChange={(e) => set({ transmission: e.target.value })}>{['Manual', 'Automatic'].map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="f">Hub<select className="input" value={v.hub_id} onChange={(e) => set({ hub_id: e.target.value })}>{hubs.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</select></label>
        <label className="f">Tag (optional)<input className="input" value={v.tag ?? ''} onChange={(e) => set({ tag: e.target.value })} placeholder="Popular / Best value" /></label>
      </div>
      <h3>Pricing</h3>
      <div className="form-grid">
        <label className="f">Price per day (₹)<input className="input" {...num('price_per_day')} /></label>
        <label className="f">Price per hour (₹)<input className="input" {...num('price_per_hour')} /></label>
        <label className="f">Deposit (₹)<input className="input" {...num('deposit')} /></label>
        <label className="f">Free km per day<input className="input" {...num('free_km_per_day')} /></label>
        <label className="f">Extra km charge (₹)<input className="input" {...num('extra_km')} /></label>
      </div>
      <h3>Photos</h3>
      <div className="gallery">
        {photos.map((u, i) => (
          <div key={u} style={{ position: 'relative' }}>
            <img src={u} alt="" />
            <button className="close" style={{ position: 'absolute', top: 6, right: 6, width: 26, height: 26, fontSize: 12 }} onClick={() => set({ photos: photos.filter((x) => x !== u) })}>✕</button>
            {i === 0 && <span className="badge b-blue" style={{ position: 'absolute', left: 6, top: 6 }}>Cover</span>}
          </div>
        ))}
        <label className="doc" style={{ cursor: 'pointer', alignItems: 'center', justifyContent: 'center', minHeight: 90, borderStyle: 'dashed' }}>
          <span style={{ fontSize: 22 }}>📷</span><span className="small bold" style={{ color: 'var(--accent)' }}>Add photos</span>
          <input type="file" accept="image/*" multiple hidden onChange={(e) => { const fl = e.target.files; upload(fl).finally(() => { e.target.value = ''; }); }} />
        </label>
      </div>
      <div className="row"><div className="grow"><div className="bold">Bookable</div><div className="small muted">Show this vehicle in the app</div></div><Toggle on={v.active} onChange={(active) => set({ active })} /></div>
      {err && <Notice tone="red">{err}</Notice>}
      <div className="row"><button className="btn grow" onClick={onClose}>Cancel</button><button className="btn primary grow" disabled={!!busy} onClick={save}>{busy || (isNew ? 'Add vehicle' : 'Save changes')}</button></div>
    </Drawer>
  );
}
