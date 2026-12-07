import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { errMsg, signedDoc } from './lib/supabase';
import { initials } from './lib/format';

export type Tone = 'gray' | 'blue' | 'green' | 'orange' | 'red';
export const Badge = ({ label, tone = 'gray' }: { label: string; tone?: Tone }) => <span className={`badge b-${tone}`}>{label}</span>;

export const bookingTone: Record<string, [string, Tone]> = {
  confirmed: ['Upcoming', 'blue'], ongoing: ['On trip', 'orange'], completed: ['Completed', 'green'], cancelled: ['Cancelled', 'red'],
};
export const listingTone: Record<string, [string, Tone]> = { review: ['In review', 'orange'], live: ['Live', 'green'], rejected: ['Rejected', 'red'] };

export function Avatar({ name }: { name?: string }) {
  return <div className="avatar">{initials(name)}</div>;
}
export function Empty({ icon = '📭', title, sub }: { icon?: string; title: string; sub?: string }) {
  return (
    <div className="empty">
      <div className="ico">{icon}</div>
      <div className="bold" style={{ color: 'var(--text)' }}>{title}</div>
      {sub && <div className="small" style={{ marginTop: 4 }}>{sub}</div>}
    </div>
  );
}
export const Spinner = () => <div className="spinner" />;
export const Notice = ({ tone = 'blue', children }: { tone?: 'blue' | 'red' | 'orange' | 'green'; children: ReactNode }) => <div className={`notice n-${tone}`}>{children}</div>;
export const KV = ({ k, v }: { k: string; v: ReactNode }) => (
  <div className="kv"><span>{k}</span><span className="bold" style={{ textAlign: 'right' }}>{v}</span></div>
);
export function Toggle({ on, onChange, disabled }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return <button type="button" disabled={disabled} className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on} />;
}
export function Tabs<T extends string>({ options, value, onChange, counts }: { options: readonly T[]; value: T; onChange: (v: T) => void; counts?: Partial<Record<T, number>> }) {
  return (
    <div className="tabs">
      {options.map((o) => (
        <button key={o} className={`tab ${o === value ? 'on' : ''}`} onClick={() => onChange(o)}>
          {o}{counts?.[o] !== undefined ? ` (${counts[o]})` : ''}
        </button>
      ))}
    </div>
  );
}

export function Drawer({ title, sub, onClose, children }: { title: string; sub?: ReactNode; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer">
        <div className="row">
          <div className="grow"><h2>{title}</h2>{sub && <div className="muted small">{sub}</div>}</div>
          <button className="close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="backdrop center" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="row"><h2 className="grow">{title}</h2><button className="close" onClick={onClose}>✕</button></div>
        {children}
      </div>
    </div>
  );
}

/** Image that opens full screen on click. */
export function Zoom({ src, alt }: { src: string; alt?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <img src={src} alt={alt} onClick={() => setOpen(true)} loading="lazy" />
      {open && <div className="lightbox" onClick={() => setOpen(false)}><img src={src} alt={alt} /></div>}
    </>
  );
}

/** A private document (licence, RC…) shown via a temporary signed link. */
export function DocTile({ label, path }: { label: string; path?: string | null | false }) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(!!path);
  useEffect(() => {
    let alive = true;
    if (!path) { setLoading(false); return; }
    signedDoc(path).then((u) => { if (alive) { setUrl(u); setLoading(false); } });
    return () => { alive = false; };
  }, [path]);
  return (
    <div className="doc">
      {url ? <Zoom src={url} alt={label} /> : <div className="missing">{loading ? 'Loading…' : path ? 'Uploaded (no preview)' : 'Not uploaded'}</div>}
      <div className="small bold">{label}</div>
      {url && <a className="small" href={url} target="_blank" rel="noreferrer">Open full size ↗</a>}
    </div>
  );
}

/** Loads data with a function; gives { data, loading, error, reload }. */
export function useData<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const ref = useRef(load);
  ref.current = load;
  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setData(await ref.current());
      setError('');
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { reload(); }, deps);
  return { data, loading, error, reload, setData };
}

/** Throws the Supabase error so useData / try-catch can show it. */
export function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

const ToastCtx = createContext<(msg: string) => void>(() => {});
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState('');
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(t.current);
    t.current = setTimeout(() => setMsg(''), 2600);
  }, []);
  return <ToastCtx.Provider value={show}>{children}{msg && <div className="toast">{msg}</div>}</ToastCtx.Provider>;
}
export const useToast = () => useContext(ToastCtx);
