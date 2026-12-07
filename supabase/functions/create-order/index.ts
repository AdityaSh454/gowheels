// GoWheels · create-order
// Calculates the price on the server and creates a Razorpay order.
// Supabase → Edge Functions → Deploy a new function → Via Editor → name: create-order → paste this file.
import { createClient } from 'npm:@supabase/supabase-js@2';

const RZP = Deno.env.get('RAZORPAY_API') ?? 'https://api.razorpay.com'; // can be changed only for local testing
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const MESSAGES: Record<string, string> = {
  not_available: 'Sorry, this vehicle is already booked for these dates.',
  vehicle_not_found: 'This vehicle is not available any more.',
  bad_dates: 'Return time must be after pickup time.',
  pickup_in_past: 'Pickup time is in the past. Please change the dates.',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const keyId = Deno.env.get('RAZORPAY_KEY_ID');
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    const serviceKey = Deno.env.get('SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!keyId || !keySecret || !serviceKey) return json({ error: 'Payments are not set up yet (missing secrets on the server).' }, 500);
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey, { auth: { persistSession: false } });

    // Who is paying?
    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: auth } = await admin.auth.getUser(token);
    const user = auth?.user;
    if (!user) return json({ error: 'Please log in again.' }, 401);

    const { vehicle_id, pickup, dropoff, coupon } = await req.json();
    const { data: q, error: qErr } = await admin.rpc('quote_trip', { p_vehicle: vehicle_id, p_pickup: pickup, p_dropoff: dropoff, p_coupon: coupon ?? null });
    if (qErr) {
      const key = Object.keys(MESSAGES).find((k) => qErr.message.includes(k));
      return json({ error: key ? MESSAGES[key] : qErr.message, code: key ?? 'quote_failed' }, 409);
    }

    // Create the Razorpay order (amount in paise)
    const rz = await fetch(`${RZP}/v1/orders`, {
      method: 'POST',
      headers: { Authorization: 'Basic ' + btoa(`${keyId}:${keySecret}`), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: q.total * 100,
        currency: 'INR',
        receipt: `gw_${Date.now()}`,
        notes: { user_id: user.id, vehicle_id, pickup, dropoff },
      }),
    });
    const order = await rz.json();
    if (!rz.ok) return json({ error: order?.error?.description ?? 'Could not start payment. Please try again.' }, 502);

    const { error: insErr } = await admin.from('payment_orders').insert({
      id: order.id, user_id: user.id, vehicle_id, hub_id: q.hub_id, pickup, dropoff,
      rent: q.rent, discount: q.discount, taxes: q.taxes, deposit: q.deposit, total: q.total, coupon: q.coupon,
    });
    if (insErr) return json({ error: insErr.message }, 500);

    const { data: profile } = await admin.from('profiles').select('name, phone, email').eq('id', user.id).maybeSingle();
    return json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: keyId,
      quote: q,
      prefill: { name: profile?.name ?? '', email: profile?.email ?? user.email ?? '', contact: (profile?.phone ?? '').replace(/\D/g, '') },
    });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
