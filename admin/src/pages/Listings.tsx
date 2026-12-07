import { useState } from 'react';
import { byId, getHubs, getListings, getProfiles } from '../lib/data';
import { day, rupees } from '../lib/format';
import { errMsg, supabase } from '../lib/supabase';
import type { Listing } from '../types';
import { Badge, DocTile, Empty, listingTone, Modal, Notice, Spinner, Tabs, useData, useToast, Zoom } from '../ui';

const TABS = ['In review', 'Live', 'Rejected', 'All'] as const;
const STATUS: Record<(typeof TABS)[number], Listing['status'] | null> = { 'In review': 'review', Live: 'live', Rejected: 'rejected', All: null };
const ORDER = ['Front', 'Back', 'Left side', 'Right side', 'Interior', 'Dashboard'];
const photosOf = (l: Listing) => Object.entries(l.photo_urls ?? {}).filter(([, u]) => /^https?:/.test(u)).sort(([a], [b]) => ORDER.indexOf(a) - ORDER.indexOf(b));

export default function Listings({ onChange }: { onChange: () => void }) {
  const toast = useToast();
  const { data, loading, error, reload } = useData(async () => {
    const [listings, profiles, hubs] = await Promise.all([getListings(), getProfiles(), getHubs()]);
    return { listings, people: byId(profiles), hubs: byId(hubs) };
  });
  const [tab, setTab] = useState<(typeof TABS)[number]>('In review');
  const [rejecting, setRejecting] = useState<Listing | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');

  if (loading && !data) return <Spinner />;
  if (error) return <Notice tone="red">{error}</Notice>;
  if (!data) return null;
  const list = data.listings.filter((l) => !STATUS[tab] || l.status === STATUS[tab]);
  const counts = Object.fromEntries(TABS.map((t) => [t, data.listings.filter((l) => !STATUS[t] || l.status === STATUS[t]).length]));

  const setStatus = async (l: Listing, status: Listing['status'], admin_note: string | null, msg: string) => {
    setBusy(l.id);
    setErr('');
    const { error } = await supabase.from('listings').update({ status, admin_note }).eq('id', l.id);
    setBusy('');
    if (error) return setErr(errMsg(error));
    toast(msg);
    setRejecting(null);
    setNote('');
    reload();
    onChange();
  };

  return (
    <>
      <div className="page-head">
        <div className="grow"><h1>Host listings</h1><div className="sub">Check photos & documents, then approve or reject</div></div>
        <button className="btn" onClick={reload}>↻ Refresh</button>
      </div>
      <Tabs options={TABS} value={tab} onChange={setTab} counts={counts} />
      {err && <Notice tone="red">{err}</Notice>}
      {list.length === 0 ? (
        <div className="card"><Empty icon="🔑" title={tab === 'In review' ? 'Nothing to review 🎉' : 'No listings here'} sub="Owners add vehicles from the Host tab in the app." /></div>
      ) : list.map((l) => {
        const owner = data.people[l.owner_id];
        const photos = photosOf(l);
        const docs = (l.docs ?? {}) as Record<string, string | boolean>;
        const docPath = (k: string) => (typeof docs[k] === 'string' ? (docs[k] as string) : null);
        return (
          <div key={l.id} className="card listing-card">
            <div className="col" style={{ gap: 10 }}>
              {photos[0] ? <img className="cover" src={photos[0][1]} alt="" /> : <div className="cover">{l.type === 'car' ? '🚗' : '🏍'}</div>}
              <div className="row wrap"><Badge label={listingTone[l.status][0]} tone={listingTone[l.status][1]} />{!l.available && <Badge label="Paused by owner" />}</div>
            </div>
            <div className="col" style={{ gap: 14 }}>
              <div className="row between wrap">
                <div><h2>{l.brand} {l.model} {l.year}</h2><div className="muted">{l.reg || 'No reg. number'} · {l.fuel} · {l.transmission} · {l.type}</div></div>
                <div style={{ textAlign: 'right' }}><div className="bold" style={{ fontSize: 18 }}>{rupees(l.price)}<span className="muted small"> /day</span></div><div className="small muted">{data.hubs[l.hub_id]?.name ?? l.hub_id}</div></div>
              </div>
              <div className="row wrap small">
                <span className="muted">Owner:</span><b>{owner?.name || '—'}</b>
                {owner?.phone && <a href={`tel:+91${owner.phone.replace(/\s/g, '')}`}>+91 {owner.phone}</a>}
                <span className="muted">{owner?.email}</span>
                <span className="muted right">Submitted {day(l.created_at)}</span>
              </div>
              {photos.length > 1 && (
                <div className="gallery">{photos.map(([slot, url]) => <div key={slot}><Zoom src={url} alt={slot} /><div className="small muted">{slot}</div></div>)}</div>
              )}
              {photos.length === 0 && <Notice tone="orange">No photos uploaded with this listing.</Notice>}
              <div className="docs">
                <DocTile label="RC" path={docPath('rc')} />
                <DocTile label="Insurance" path={docPath('insurance')} />
                <DocTile label="PUC" path={docPath('puc')} />
              </div>
              {l.admin_note && <Notice tone={l.status === 'rejected' ? 'red' : 'blue'}>Note to owner: {l.admin_note}</Notice>}
              {l.status === 'live' && <div className="small muted">Host earned so far: <b>{rupees(l.earned)}</b></div>}
              <div className="row wrap">
                {l.status !== 'live' && <button className="btn green" disabled={busy === l.id} onClick={() => setStatus(l, 'live', null, `${l.brand} ${l.model} is live`)}>✓ Approve & go live</button>}
                {l.status !== 'rejected' && <button className="btn red" disabled={busy === l.id} onClick={() => { setRejecting(l); setNote(''); }}>{l.status === 'live' ? 'Take down' : 'Reject'}</button>}
              </div>
            </div>
          </div>
        );
      })}
      {rejecting && (
        <Modal title={`Reject ${rejecting.brand} ${rejecting.model}?`} onClose={() => setRejecting(null)}>
          <div className="muted">The owner will see this note in the app.</div>
          <label className="f">Reason<textarea className="input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Insurance photo is not readable — please upload again" /></label>
          <div className="row wrap">{['Photos are blurry', 'Insurance expired', 'RC not readable', 'Number plate not visible'].map((r) => <button key={r} className="btn small" onClick={() => setNote(r)}>{r}</button>)}</div>
          <div className="row"><button className="btn grow" onClick={() => setRejecting(null)}>Back</button><button className="btn red solid grow" disabled={!note.trim() || busy === rejecting.id} onClick={() => setStatus(rejecting, 'rejected', note.trim(), 'Listing rejected')}>Reject</button></div>
        </Modal>
      )}
    </>
  );
}
