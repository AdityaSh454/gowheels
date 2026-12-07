// GoWheels · refund-payment (admin only)
// Cancels a booking and sends the refund back through Razorpay.
// Supabase → Edge Functions → Deploy a new function → Via Editor → name: refund-payment → paste this file.
import { createClient } from 'npm:@supabase/supabase-js@2';

const RZP = Deno.env.get('RAZORPAY_API') ?? 'https://api.razorpay.com'; // can be changed only for local testing
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const keyId = Deno.env.get('RAZORPAY_KEY_ID')!;
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    const serviceKey = Deno.env.get('SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!keySecret || !serviceKey) return json({ error: 'Payments are not set up yet (missing secrets on the server).' }, 500);
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey, { auth: { persistSession: false } });

    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: auth } = await admin.auth.getUser(token);
    if (!auth?.user) return json({ error: 'Please log in again.' }, 401);
    const { data: me } = await admin.from('profiles').select('is_admin').eq('id', auth.user.id).maybeSingle();
    if (!me?.is_admin) return json({ error: 'Only admins can refund.' }, 403);

    const { booking_id, amount, reason } = await req.json();
    const { data: b } = await admin.from('bookings').select('*').eq('id', booking_id).maybeSingle();
    if (!b) return json({ error: 'Booking not found.' }, 404);
    const refund = Math.max(0, Math.min(Math.round(Number(amount) || 0), b.total));

    let refundId: string | null = null;
    if (b.payment_id && refund > 0) {
      const r = await fetch(`${RZP}/v1/payments/${b.payment_id}/refund`, {
        method: 'POST',
        headers: { Authorization: 'Basic ' + btoa(`${keyId}:${keySecret}`), 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: refund * 100, speed: 'normal', notes: { booking_id, reason: reason ?? '' } }),
      });
      const out = await r.json();
      if (!r.ok) return json({ error: out?.error?.description ?? 'Razorpay refund failed.' }, 502);
      refundId = out.id;
    }
    const { data: updated, error } = await admin.from('bookings')
      .update({ status: 'cancelled', refund, cancel_reason: reason ?? 'Cancelled by GoWheels', refund_id: refundId })
      .eq('id', booking_id).select().single();
    if (error) return json({ error: error.message }, 500);
    return json({ booking: updated, refund_id: refundId, manual: !b.payment_id });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
