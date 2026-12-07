import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { coupons, Hub, replaceCatalog, Vehicle, VehicleType, vehicleById } from '../data/mock';
import { friendlyError, isBackendOn, supabase } from '../lib/supabase';
import { documentUrl, Picked, publicUrl, uploadImage } from '../lib/upload';
import { callFn, FnError, PaymentOrder, PaymentResult } from '../lib/payments';
import { addDays, diffDays } from '../utils/format';

export type BookingStatus = 'confirmed' | 'ongoing' | 'completed' | 'cancelled';

export type Booking = {
  id: string;
  vehicleId: string;
  hubId: string;
  pickup: Date;
  dropoff: Date;
  status: BookingStatus;
  rent: number;
  discount: number;
  taxes: number;
  deposit: number;
  total: number;
  coupon?: string;
  paidVia: string;
  bookedAt: Date;
  rated?: boolean;
  rating?: number;
  review?: string;
  cancelReason?: string;
  refund?: number;
  paymentId?: string;
};

export type Filters = {
  types: string[];
  transmission: 'Any' | 'Manual' | 'Automatic';
  fuel: string[];
  seats: 'Any' | '4+' | '5+' | '7+';
  topRated: boolean;
  minPrice: number;
  maxPrice: number;
};

export type Listing = {
  id: string;
  name: string;
  type: VehicleType;
  brand: string;
  model: string;
  year: number;
  fuel: string;
  transmission: string;
  reg: string;
  price: number;
  hubId: string;
  photos: string[];
  photoUrls: Record<string, string>; // slot → photo link
  status: 'live' | 'review' | 'rejected';
  available: boolean;
  blockedDates: string[]; // 'YYYY-MM-DD'
  earned: number;
  note: string;
  adminNote?: string; // message from GoWheels (e.g. why it was rejected)
};

export type ListingDraft = {
  type: VehicleType;
  brand: string;
  model: string;
  year: string;
  fuel: string;
  transmission: 'Manual' | 'Automatic';
  reg: string;
  photos: Record<string, Picked>; // slot → chosen photo
  price: string;
  hubId: string;
  docs: Partial<Record<ListingDocKey, Picked>>;
  confirmed: boolean;
};

export type ListingDocKey = 'rc' | 'insurance' | 'puc';
export type DocKey = 'dlFront' | 'dlBack' | 'idProof';
export type User = { name: string; phone: string; email: string; dob: string; gender: string; emergency: string };
/** false = not uploaded; otherwise the stored file path (or a local photo in demo mode). */
export type Docs = Record<DocKey, string | false>;
export type Prefs = { trips: boolean; offers: boolean; whatsapp: boolean; language: string };
export type Payout = { mode: 'Bank account' | 'UPI'; name: string; acc: string; ifsc: string; upi: string; pan: string };

export type Quote = { days: number; rent: number; discount: number; taxes: number; deposit: number; total: number; couponValid: boolean };

/** Price calculation used on vehicle details, checkout and extend screens. */
export function quote(v: Vehicle, pickup: Date, dropoff: Date, couponCode?: string | null): Quote {
  const days = diffDays(pickup, dropoff);
  const rent = v.pricePerDay * days;
  let discount = 0;
  let couponValid = false;
  const c = coupons.find((x) => x.code === couponCode);
  if (c && (!c.min || rent >= c.min) && (!c.bikesOnly || v.type === 'bike')) {
    couponValid = true;
    if (c.percent) discount = Math.min(Math.round((rent * c.percent) / 100), c.max ?? Infinity);
    if (c.flat) discount = c.flat;
  }
  const taxes = Math.round((rent - discount) * 0.18);
  return { days, rent, discount, taxes, deposit: v.deposit, total: rent - discount + taxes + v.deposit, couponValid };
}

const at = (daysFromNow: number, hour: number) => {
  const d = addDays(new Date(), daysFromNow);
  d.setHours(hour, 0, 0, 0);
  return d;
};

// ---------- Demo data (used only when Supabase keys are not set) ----------
function seedBookings(): Booking[] {
  const q1 = quote(vehicleById('v2')!, at(2, 10), at(4, 10), 'FIRST20');
  const q2 = quote(vehicleById('b1')!, at(8, 7), at(10, 19));
  const q3 = quote(vehicleById('v3')!, at(-12, 9), at(-10, 9));
  return [
    { id: 'GW-10482', vehicleId: 'v2', hubId: 'indiranagar', pickup: at(2, 10), dropoff: at(4, 10), status: 'confirmed', ...q1, coupon: 'FIRST20', paidVia: 'UPI · rahul@okaxis', bookedAt: at(-1, 18) },
    { id: 'GW-10511', vehicleId: 'b1', hubId: 'koramangala', pickup: at(8, 7), dropoff: at(10, 19), status: 'confirmed', ...q2, paidVia: 'UPI · rahul@okaxis', bookedAt: at(-1, 19) },
    { id: 'GW-10390', vehicleId: 'v3', hubId: 'indiranagar', pickup: at(-12, 9), dropoff: at(-10, 9), status: 'completed', ...q3, paidVia: 'Card ••4821', bookedAt: at(-15, 12) },
  ];
}
const demoListing = (l: Partial<Listing> & Pick<Listing, 'id' | 'type' | 'brand' | 'model' | 'year' | 'reg' | 'price' | 'status' | 'earned'>): Listing =>
  withNote({ fuel: 'Petrol', transmission: 'Manual', hubId: 'indiranagar', photos: [], photoUrls: {}, available: true, blockedDates: [], name: '', note: '', ...l });
const demoListings = (): Listing[] => [
  demoListing({ id: 'L1', type: 'car', brand: 'Hyundai', model: 'Creta', year: 2024, reg: 'KA 01 AB 1234', price: 2500, status: 'live', earned: 18400 }),
  demoListing({ id: 'L2', type: 'bike', brand: 'Royal Enfield', model: 'Classic 350', year: 2024, reg: 'KA 03 RE 7781', price: 1100, status: 'review', earned: 0 }),
];
const demoUser: User = { name: 'Rahul Kumar', phone: '98765 43210', email: 'rahul.k@email.com', dob: '15 / 08 / 1996', gender: 'Male', emergency: 'Priya Kumar · 98450 12345' };
const emptyUser: User = { name: '', phone: '', email: '', dob: '', gender: 'Male', emergency: '' };
const defaultPrefs: Prefs = { trips: true, offers: false, whatsapp: true, language: 'English' };
const noDocs: Docs = { dlFront: false, dlBack: false, idProof: false };

const emptyDraft = (): ListingDraft => ({
  type: 'car', brand: '', model: '', year: '', fuel: 'Petrol', transmission: 'Manual', reg: '', photos: {},
  price: '', hubId: 'indiranagar', docs: {}, confirmed: false,
});

// ---------- Database row ⇄ app object ----------
/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;
const toVehicle = (r: Row): Vehicle => ({
  id: r.id, name: r.name, type: r.type, category: r.category, year: r.year, fuel: r.fuel, transmission: r.transmission, seats: r.seats,
  reg: r.reg, pricePerDay: r.price_per_day, pricePerHour: r.price_per_hour, deposit: r.deposit, freeKmPerDay: r.free_km_per_day,
  extraKm: r.extra_km, rating: Number(r.rating), trips: r.trips, hubId: r.hub_id, host: r.host_name, tag: r.tag ?? undefined, active: r.active, photos: r.photos ?? [],
});
const toHub = (r: Row): Hub => ({ id: r.id, name: r.name, area: r.area, timings: r.timings, vehicles: 0 });
const toBooking = (r: Row): Booking => ({
  id: r.id, vehicleId: r.vehicle_id, hubId: r.hub_id, pickup: new Date(r.pickup), dropoff: new Date(r.dropoff), status: r.status,
  rent: r.rent, discount: r.discount, taxes: r.taxes, deposit: r.deposit, total: r.total, coupon: r.coupon ?? undefined,
  paidVia: r.paid_via, bookedAt: new Date(r.booked_at), rated: r.rated, rating: r.rating ?? undefined, review: r.review ?? undefined,
  cancelReason: r.cancel_reason ?? undefined, refund: r.refund ?? undefined, paymentId: r.payment_id ?? undefined,
});
const bookingPatchToRow = (p: Partial<Booking>): Row => {
  const map: Record<string, string> = { dropoff: 'dropoff', status: 'status', rent: 'rent', taxes: 'taxes', total: 'total', rated: 'rated', rating: 'rating', review: 'review', cancelReason: 'cancel_reason', refund: 'refund' };
  const row: Row = {};
  for (const [k, v] of Object.entries(p)) if (map[k]) row[map[k]] = v instanceof Date ? v.toISOString() : v;
  return row;
};
function withNote(l: Listing): Listing {
  const name = `${l.brand} ${l.model}${l.year ? ' ' + l.year : ''}`.trim();
  const note = l.status === 'review' ? 'We’ll verify photos & documents within 24 hours' : l.status === 'rejected' ? (l.adminNote ? `Not approved · ${l.adminNote}` : 'Not approved · contact support') : l.available ? 'Live · customers can book it' : 'Paused · hidden from search';
  return { ...l, name, note };
}
const toListing = (r: Row): Listing => withNote({
  id: r.id, name: '', type: r.type, brand: r.brand, model: r.model, year: r.year, fuel: r.fuel, transmission: r.transmission, reg: r.reg,
  price: r.price, hubId: r.hub_id, photos: r.photos ?? [], photoUrls: r.photo_urls ?? {}, status: r.status, available: r.available, blockedDates: r.blocked_dates ?? [],
  earned: r.earned, note: '', adminNote: r.admin_note ?? undefined,
});
/* eslint-enable @typescript-eslint/no-explicit-any */

const fail = (e: unknown): never => {
  throw new Error(friendlyError(e));
};

function useAppState() {
  const demo = !isBackendOn;
  // Auth
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(demo);
  const [catalogReady, setCatalogReady] = useState(demo);
  const [catalogVersion, setCatalogVersion] = useState(0);
  // Profile
  const [user, setUserState] = useState<User>(demo ? demoUser : emptyUser);
  const [docs, setDocsState] = useState<Docs>(demo ? { dlFront: 'demo', dlBack: 'demo', idProof: false } : noDocs);
  const [prefs, setPrefsState] = useState<Prefs>(defaultPrefs);
  const [payout, setPayoutState] = useState<Payout | null>(null);
  // Search
  const [city, setCity] = useState('Bengaluru');
  const [hubId, setHubId] = useState('indiranagar');
  const [vehicleType, setVehicleType] = useState<VehicleType>('car');
  const [pickup, setPickup] = useState(at(1, 10));
  const [dropoff, setDropoff] = useState(at(3, 10));
  const [filters, setFilters] = useState<Filters>({ types: [], transmission: 'Any', fuel: [], seats: 'Any', topRated: false, minPrice: 0, maxPrice: 5000 });
  const [busy, setBusy] = useState<string[]>([]);
  // User data
  const [saved, setSaved] = useState<string[]>(demo ? ['v2', 'b1', 'v3', 'b2'] : []);
  const [bookings, setBookings] = useState<Booking[]>(demo ? seedBookings : []);
  const [listings, setListings] = useState<Listing[]>(demo ? demoListings : []);
  // Checkout + misc
  const [coupon, setCoupon] = useState<string | null>(demo ? 'FIRST20' : null);
  const [payMethod, setPayMethod] = useState('UPI');
  const [draft, setDraft] = useState<ListingDraft>(emptyDraft);
  const [unread, setUnread] = useState(2);
  const [pendingOrder, setPendingOrder] = useState<(PaymentOrder & { vehicleId: string; method: string }) | null>(null);

  const uid = session?.user.id;

  // ---- Session ----
  useEffect(() => {
    if (demo) return;
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .catch(() => setSession(null))
      .finally(() => setAuthReady(true));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [demo]);

  // ---- Hubs & vehicles (public) ----
  const loadCatalog = useCallback(async () => {
    if (demo) return;
    try {
      const [h, v] = await Promise.all([
        supabase.from('hubs').select('*').order('name'),
        supabase.from('vehicles').select('*'),
      ]);
      if (!h.error && !v.error && h.data?.length) {
        replaceCatalog(h.data.map(toHub), (v.data ?? []).map(toVehicle));
        setCatalogVersion((n) => n + 1);
      } else if (h.error || v.error) console.warn('catalog load failed', (h.error ?? v.error)?.message);
    } catch (e) {
      console.warn('catalog load failed', e);
    } finally {
      setCatalogReady(true);
    }
  }, [demo]);
  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  // ---- The signed-in user's own data ----
  const loadMine = useCallback(async () => {
    if (demo || !uid) return;
    const [p, b, s, l] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('bookings').select('*').order('pickup', { ascending: false }),
      supabase.from('saved').select('vehicle_id'),
      supabase.from('listings').select('*').order('created_at', { ascending: false }),
    ]);
    if (p.data) {
      const r = p.data;
      setUserState({ name: r.name, phone: r.phone, email: r.email, dob: r.dob, gender: r.gender, emergency: r.emergency });
      setDocsState({ ...noDocs, ...(r.docs ?? {}) });
      setPrefsState({ ...defaultPrefs, ...(r.prefs ?? {}) });
      setPayoutState(r.payout ?? null);
    }
    if (b.data) setBookings(b.data.map(toBooking));
    if (s.data) setSaved(s.data.map((x) => x.vehicle_id as string));
    if (l.data) setListings(l.data.map(toListing));
  }, [demo, uid]);
  useEffect(() => {
    if (demo) return;
    if (uid) loadMine();
    else {
      setUserState(emptyUser);
      setDocsState(noDocs);
      setBookings([]);
      setSaved([]);
      setListings([]);
      setPayoutState(null);
    }
  }, [demo, uid, loadMine]);

  // ---- Which vehicles are already booked for the chosen dates ----
  useEffect(() => {
    if (demo) return;
    let alive = true;
    supabase.rpc('busy_vehicles', { p_from: pickup.toISOString(), p_to: dropoff.toISOString() }).then(({ data }) => {
      if (alive && data) setBusy((data as unknown as string[]).map((x) => (typeof x === 'string' ? x : (x as { busy_vehicles: string }).busy_vehicles)));
    });
    return () => {
      alive = false;
    };
  }, [demo, pickup, dropoff, catalogVersion, bookings.length]);

  // ---- Auth actions ----
  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) fail(error);
  };
  /** Returns true when the user must confirm their email before logging in. */
  const signUp = async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim() } } });
    if (error) fail(error);
    return !data.session;
  };
  const signOut = async () => {
    if (!demo) await supabase.auth.signOut();
  };

  // ---- Profile actions (save locally right away, then to the database) ----
  const saveProfile = async (patch: Row) => {
    if (demo || !uid) return;
    const { error } = await supabase.from('profiles').update(patch).eq('id', uid);
    if (error) console.warn('profile save failed', error.message);
  };
  const setUser = (u: User) => {
    setUserState(u);
    saveProfile({ name: u.name, phone: u.phone, email: u.email, dob: u.dob, gender: u.gender, emergency: u.emergency });
  };
  const setDocs = (d: Docs) => {
    setDocsState(d);
    saveProfile({ docs: d });
  };
  /** Uploads a licence / ID photo and remembers it on the profile. */
  const uploadDoc = async (key: DocKey, file: Picked) => {
    if (demo || !uid) {
      setDocs({ ...docs, [key]: file.uri });
      return;
    }
    const path = await uploadImage('documents', `${uid}/${key}-${Date.now()}`, file);
    const next = { ...docs, [key]: path };
    setDocsState(next);
    const { error } = await supabase.from('profiles').update({ docs: next }).eq('id', uid);
    if (error) fail(error);
  };
  /** A link to show an uploaded document (private files get a 1-hour link). */
  const docUrl = async (key: DocKey): Promise<string | null> => {
    const v = docs[key];
    if (!v || v === 'demo') return null;
    if (demo || /^(file|blob|data|https?):/.test(v)) return v;
    return documentUrl(v);
  };

  const setPrefs = (p: Prefs) => {
    setPrefsState(p);
    saveProfile({ prefs: p });
  };
  const setPayout = (p: Payout) => {
    setPayoutState(p);
    saveProfile({ payout: p });
  };

  const toggleSaved = (id: string) => {
    const on = saved.includes(id);
    setSaved((s) => (on ? s.filter((x) => x !== id) : [...s, id]));
    if (demo || !uid) return;
    (on ? supabase.from('saved').delete().eq('vehicle_id', id) : supabase.from('saved').insert({ vehicle_id: id })).then(({ error }) => {
      if (error) console.warn('saved failed', error.message);
    });
  };

  // ---- Bookings ----
  const createBooking = async (vehicleId: string): Promise<Booking> => {
    const v = vehicleById(vehicleId)!;
    const q = quote(v, pickup, dropoff, coupon);
    const paidVia = payMethod === 'UPI' ? 'UPI' : payMethod;
    const couponCode = q.couponValid ? coupon ?? undefined : undefined;
    if (demo) {
      const b: Booking = { id: 'GW-' + (10500 + Math.floor(Math.random() * 400)), vehicleId, hubId: v.hubId, pickup, dropoff, status: 'confirmed', ...q, coupon: couponCode, paidVia, bookedAt: new Date() };
      setBookings((bs) => [b, ...bs]);
      return b;
    }
    const { data, error } = await supabase
      .from('bookings')
      .insert({
        vehicle_id: vehicleId, hub_id: v.hubId, pickup: pickup.toISOString(), dropoff: dropoff.toISOString(),
        rent: q.rent, discount: q.discount, taxes: q.taxes, deposit: q.deposit, total: q.total, coupon: couponCode ?? null, paid_via: paidVia,
      })
      .select()
      .single();
    if (error) fail(error);
    const b = toBooking(data!);
    setBookings((bs) => [b, ...bs]);
    return b;
  };

  /**
   * Starts a Razorpay payment. Returns 'ready' (open the checkout screen),
   * or 'direct' when payments are not set up yet (book without paying, like before).
   */
  const startPayment = async (vehicleId: string): Promise<'ready' | 'direct'> => {
    if (demo) return 'direct';
    try {
      const order = await callFn<PaymentOrder>('create-order', {
        vehicle_id: vehicleId, pickup: pickup.toISOString(), dropoff: dropoff.toISOString(), coupon,
      });
      setPendingOrder({ ...order, vehicleId, method: payMethod });
      return 'ready';
    } catch (e) {
      if (e instanceof FnError && e.message === 'not_deployed') return 'direct';
      throw new Error((e as Error).message);
    }
  };

  /** Called after Razorpay says "paid": the server checks it and creates the booking. */
  const completePayment = async (result: PaymentResult): Promise<Booking> => {
    try {
      const out = await callFn<{ booking: Row }>('verify-payment', { ...result });
      const b = toBooking(out.booking);
      setBookings((bs) => [b, ...bs.filter((x) => x.id !== b.id)]);
      setPendingOrder(null);
      return b;
    } catch (e) {
      const err = e as FnError;
      throw Object.assign(new Error(err.message), { refunded: !!err.extra?.refunded });
    }
  };

  const updateBooking = async (id: string, patch: Partial<Booking>) => {
    const before = bookings;
    setBookings((bs) => bs.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    if (demo) return;
    const { error } = await supabase.from('bookings').update(bookingPatchToRow(patch)).eq('id', id);
    if (error) {
      setBookings(before);
      fail(error);
    }
  };

  // ---- Host listings ----
  /** Uploads photos & documents, then saves the listing. onProgress gets (done, total). */
  const submitListing = async (onProgress?: (done: number, total: number) => void) => {
    const slots = Object.keys(draft.photos);
    const base = {
      type: draft.type, brand: draft.brand.trim(), model: draft.model.trim(), year: Number(draft.year) || new Date().getFullYear(),
      fuel: draft.fuel, transmission: draft.transmission, reg: draft.reg.trim(), price: Number(draft.price.replace(/,/g, '')) || 0,
      hubId: draft.hubId, photos: slots,
    };
    if (demo || !uid) {
      const photoUrls = Object.fromEntries(slots.map((k) => [k, draft.photos[k].uri]));
      setListings((ls) => [withNote({ ...base, id: 'L' + (ls.length + 1), name: '', photoUrls, status: 'review', available: true, blockedDates: [], earned: 0, note: '' }), ...ls]);
      return;
    }
    const folder = `${uid}/${Date.now().toString(36)}`;
    const docKeys = Object.keys(draft.docs) as ListingDocKey[];
    const total = slots.length + docKeys.length;
    let done = 0;
    onProgress?.(done, total);
    const photoUrls: Record<string, string> = {};
    for (const slot of slots) {
      const path = await uploadImage('vehicle-photos', `${folder}/${slot.replace(/\s+/g, '-').toLowerCase()}`, draft.photos[slot]);
      photoUrls[slot] = publicUrl(path);
      onProgress?.(++done, total);
    }
    const docPaths: Record<string, string> = {};
    for (const k of docKeys) {
      docPaths[k] = await uploadImage('documents', `${folder}/${k}`, draft.docs[k]!);
      onProgress?.(++done, total);
    }
    const { data, error } = await supabase
      .from('listings')
      .insert({ type: base.type, brand: base.brand, model: base.model, year: base.year, fuel: base.fuel, transmission: base.transmission, reg: base.reg, price: base.price, hub_id: base.hubId, photos: slots, photo_urls: photoUrls, docs: docPaths })
      .select()
      .single();
    if (error) fail(error);
    setListings((ls) => [toListing(data!), ...ls]);
  };

  const updateListing = async (id: string, patch: Partial<Pick<Listing, 'price' | 'available' | 'blockedDates'>>) => {
    setListings((ls) => ls.map((l) => (l.id === id ? withNote({ ...l, ...patch }) : l)));
    if (demo) return;
    const row: Row = {};
    if (patch.price !== undefined) row.price = patch.price;
    if (patch.available !== undefined) row.available = patch.available;
    if (patch.blockedDates !== undefined) row.blocked_dates = patch.blockedDates;
    const { error } = await supabase.from('listings').update(row).eq('id', id);
    if (error) fail(error);
    loadCatalog();
  };

  const removeListing = async (id: string) => {
    setListings((ls) => ls.filter((l) => l.id !== id));
    if (demo) return;
    const { error } = await supabase.from('listings').delete().eq('id', id);
    if (error) fail(error);
    loadCatalog();
  };

  const refresh = async () => {
    await Promise.all([loadCatalog(), loadMine()]);
  };

  return {
    demo, session, authReady, catalogReady, catalogVersion, refresh, signIn, signUp, signOut,
    user, setUser, docs, setDocs, prefs, setPrefs, payout, setPayout,
    city, setCity, hubId, setHubId, vehicleType, setVehicleType, pickup, setPickup, dropoff, setDropoff,
    filters, setFilters, busy, saved, uploadDoc, docUrl, pendingOrder, setPendingOrder, startPayment, completePayment, toggleSaved, bookings, createBooking, updateBooking,
    coupon, setCoupon, payMethod, setPayMethod, listings, draft, setDraft, resetDraft: () => setDraft(emptyDraft()),
    submitListing, updateListing, removeListing, unread, setUnread,
  };
}

type AppState = ReturnType<typeof useAppState>;
const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const state = useAppState();
  const value = useMemo(() => state, [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}
