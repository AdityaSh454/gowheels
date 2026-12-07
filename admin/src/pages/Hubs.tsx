import { useState } from 'react';
import { getHubs, getVehicles } from '../lib/data';
import { errMsg, supabase } from '../lib/supabase';
import type { Hub } from '../types';
import { Empty, Modal, Notice, Spinner, useData, useToast } from '../ui';

const blank: Hub = { id: '', name: '', area: '', timings: '8 AM–10 PM', city: 'Bengaluru' };
const slug = (s: string) => s.toLowerCase().replace(/hub/g, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function Hubs() {
  const toast = useToast();
  const { data, loading, error, reload } = useData(async () => ({ hubs: await getHubs(), vehicles: await getVehicles() }));
  const [edit, setEdit] = useState<{ hub: Hub; isNew: boolean } | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (loading && !data) return <Spinner />;
  if (error) return <Notice tone="red">{error}</Notice>;
  if (!data) return null;
  const save = async () => {
    if (!edit) return;
    const h = { ...edit.hub, id: edit.isNew ? slug(edit.hub.name) : edit.hub.id };
    if (!h.id || !h.name.trim()) return setErr('Please enter a hub name.');
    setBusy(true);
    setErr('');
    const { error } = edit.isNew ? await supabase.from('hubs').insert(h) : await supabase.from('hubs').update(h).eq('id', h.id);
    setBusy(false);
    if (error) return setErr(/duplicate/.test(error.message) ? 'A hub with this name already exists.' : errMsg(error));
    toast(edit.isNew ? 'Hub added' : 'Hub saved');
    setEdit(null);
    reload();
  };
  const set = (p: Partial<Hub>) => edit && setEdit({ ...edit, hub: { ...edit.hub, ...p } });
  return (
    <>
      <div className="page-head">
        <div className="grow"><h1>Hubs</h1><div className="sub">Pickup & return locations</div></div>
        <button className="btn primary" onClick={() => { setErr(''); setEdit({ hub: blank, isNew: true }); }}>+ Add hub</button>
      </div>
      {data.hubs.length === 0 ? <div className="card"><Empty icon="📍" title="No hubs yet" /></div> : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
          {data.hubs.map((h) => {
            const vs = data.vehicles.filter((v) => v.hub_id === h.id && v.active);
            return (
              <div key={h.id} className="card col">
                <div className="row"><div className="stat"><div className="i">📍</div></div><div className="grow"><h3>{h.name}</h3><div className="small muted">{h.area} · {h.city}</div></div></div>
                <div className="small muted">🕘 {h.timings}</div>
                <div className="small">{(() => { const c = vs.filter((v) => v.type === 'car').length, b = vs.filter((v) => v.type === 'bike').length; return <><b>{c}</b> {c === 1 ? 'car' : 'cars'} · <b>{b}</b> {b === 1 ? 'bike' : 'bikes'}</>; })()}</div>
                <button className="btn small" onClick={() => { setErr(''); setEdit({ hub: h, isNew: false }); }}>Edit</button>
              </div>
            );
          })}
        </div>
      )}
      {edit && (
        <Modal title={edit.isNew ? 'Add hub' : `Edit ${edit.hub.name}`} onClose={() => setEdit(null)}>
          <label className="f">Hub name<input className="input" value={edit.hub.name} onChange={(e) => set({ name: e.target.value })} placeholder="Jayanagar Hub" /></label>
          <label className="f">Area / landmark<input className="input" value={edit.hub.area} onChange={(e) => set({ area: e.target.value })} placeholder="4th Block" /></label>
          <div className="form-grid">
            <label className="f">Timings<input className="input" value={edit.hub.timings} onChange={(e) => set({ timings: e.target.value })} /></label>
            <label className="f">City<input className="input" value={edit.hub.city} onChange={(e) => set({ city: e.target.value })} /></label>
          </div>
          {err && <Notice tone="red">{err}</Notice>}
          <div className="row"><button className="btn grow" onClick={() => setEdit(null)}>Cancel</button><button className="btn primary grow" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save'}</button></div>
        </Modal>
      )}
    </>
  );
}
