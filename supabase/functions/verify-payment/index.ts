// GoWheels · verify-payment
// Checks Razorpay's signature, then creates the booking. If the vehicle got booked meanwhile, refunds automatically.
// Supabase → Edge Functions → Deploy a new function → Via Editor → name: verify-payment → paste this file.
import { createClient } from 'npm:@supabase/supabase-js@2';

const RZP = Deno.env.get('RAZORPAY_API') ?? 'https://api.razorpay.com'; // can be changed only for local testing
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

async function hmacHex(secret: string, message: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
const sameText = (a: string, b: string) => a.length === b.length && [...a].reduce((d, c, i) => d | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const keyId = Deno.env.get('RAZORPAY_KEY_ID')!;
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    const serviceKey = Deno.env.get('SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!keySecret || !serviceKey) return json({ error: 'Payments are not set up yet (missing secrets on the server).' }, 500);
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey, { auth: { persistSession: false } });
    const rzAuth = { Authorization: 'Basic ' + btoa(`${keyId}:${keySecret}`) };

    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: auth } = await admin.auth.getUser(token);
    const user = auth?.user;
    if (!user) return json({ error: 'Please log in again.' }, 401);

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) return json({ error: 'Missing payment details.' }, 400);

    const { data: po } = await admin.from('payment_orders').select('*').eq('id', razorpay_order_id).eq('user_id', user.id).maybeSingle();
    if (!po) return json({ error: 'Payment order not found.' }, 404);
    if (po.status === 'paid' && po.booking_id) {
      const { data: existing } = await admin.from('bookings').select('*').eq('id', po.booking_id).single();
      return json({ booking: existing });
    }

    // 1. Is this really from Razorpay?
    const expected = await hmacHex(keySecret, `${razorpay_order_id}|${razorpay_payment_id}`);
    if (!sameText(expected, String(razorpay_signature))) {
      await admin.from('payment_orders').update({ status: 'failed', error: 'bad signature', payment_id: razorpay_payment_id }).eq('id', po.id);
      return json({ error: 'Payment could not be verified.' }, 400);
    }

    // 2. How did they pay? (UPI / card / netbanking) — for the receipt only
    let paidVia = 'Razorpay';
    try {
      const p = await (await fetch(`${RZP}/v1/payments/${razorpay_payment_id}`, { headers: rzAuth })).json();
      const m = { upi: 'UPI', card: 'Card', netbanking: 'Netbanking', wallet: 'Wallet' }[p?.method as string] ?? 'Razorpay';
      paidVia = p?.vpa ? `UPI · ${p.vpa}` : p?.card?.last4 ? `Card ••${p.card.last4}` : p?.bank ? `${m} · ${p.bank}` : m;
    } catch { /* not important */ }

    // 3. Create the booking
    const { data: booking, error: bErr } = await admin.from('bookings').insert({
      user_id: po.user_id, vehicle_id: po.vehicle_id, hub_id: po.hub_id, pickup: po.pickup, dropoff: po.dropoff, status: 'confirmed',
      rent: po.rent, discount: po.discount, taxes: po.taxes, deposit: po.deposit, total: po.total, coupon: po.coupon,
      paid_via: paidVia, payment_id: razorpay_payment_id, order_id: razorpay_order_id,
    }).select().single();

    if (bErr) {
      // Someone else booked the same vehicle a moment earlier → give the money back
      const r = await fetch(`${RZP}/v1/payments/${razorpay_payment_id}/refund`, {
        method: 'POST', headers: { ...rzAuth, 'Content-Type': 'application/json' }, body: JSON.stringify({ speed: 'normal', notes: { reason: 'vehicle no longer available' } }),
      });
      await admin.from('payment_orders').update({ status: r.ok ? 'refunded' : 'failed', payment_id: razorpay_payment_id, error: bErr.message }).eq('id', po.id);
      const taken = /no_double_booking|exclusion/.test(bErr.message);
      return json({ error: taken ? 'Sorry, this vehicle was booked by someone else a moment ago. Your money will be refunded in 5–7 days.' : bErr.message, refunded: r.ok }, 409);
    }

    await admin.from('payment_orders').update({ status: 'paid', payment_id: razorpay_payment_id, booking_id: booking.id, error: null }).eq('id', po.id);
    return json({ booking });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
