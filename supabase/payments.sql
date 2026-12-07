-- =============================================================
-- GoWheels · Phase 4: Razorpay payments
-- Supabase → SQL Editor → New query → paste this file → Run
-- Safe to run more than once. Does NOT delete any data.
-- Run this only AFTER the edge functions are deployed (see PAYMENTS-SETUP.md).
-- =============================================================

-- 1. Payment details on bookings
alter table public.bookings add column if not exists payment_id text;
alter table public.bookings add column if not exists order_id text;
alter table public.bookings add column if not exists refund_id text;

-- 2. One row per Razorpay order (created by the server, never by the app directly)
create table if not exists public.payment_orders (
  id text primary key,                     -- Razorpay order id (order_...)
  user_id uuid not null references auth.users (id) on delete cascade,
  vehicle_id text not null references public.vehicles (id),
  hub_id text not null references public.hubs (id),
  pickup timestamptz not null,
  dropoff timestamptz not null,
  rent int not null, discount int not null, taxes int not null, deposit int not null, total int not null,
  coupon text,
  status text not null default 'created' check (status in ('created', 'paid', 'failed', 'refunded')),
  payment_id text,
  booking_id text references public.bookings (id),
  error text,
  created_at timestamptz not null default now()
);
alter table public.payment_orders enable row level security;
drop policy if exists "own payment orders" on public.payment_orders;
create policy "own payment orders" on public.payment_orders for select using (user_id = auth.uid() or public.is_admin());
grant select on public.payment_orders to authenticated;

-- 3. Price is calculated on the server, so nobody can change it in the app.
--    Same rules as the app: days rounded up, coupons, 18% GST on (rent − discount), + deposit.
create or replace function public.quote_trip(p_vehicle text, p_pickup timestamptz, p_dropoff timestamptz, p_coupon text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v public.vehicles; days int; rent int; disc int := 0; code text := upper(coalesce(trim(p_coupon), ''));
begin
  select * into v from public.vehicles where id = p_vehicle and active;
  if not found then raise exception 'vehicle_not_found'; end if;
  if p_dropoff <= p_pickup then raise exception 'bad_dates'; end if;
  if p_pickup < now() - interval '2 hours' then raise exception 'pickup_in_past'; end if;
  if exists (select 1 from public.bookings where vehicle_id = p_vehicle and status in ('confirmed', 'ongoing')
             and tstzrange(pickup, dropoff) && tstzrange(p_pickup, p_dropoff)) then
    raise exception 'not_available';
  end if;
  days := greatest(1, ceil(extract(epoch from (p_dropoff - p_pickup)) / 86400.0)::int);
  rent := v.price_per_day * days;
  if code = 'FIRST20' and rent >= 2000 then disc := least(round(rent * 0.20)::int, 1500);
  elsif code = 'WEEKEND10' then disc := least(round(rent * 0.10)::int, 800);
  elsif code = 'BIKE99' and rent >= 799 and v.type = 'bike' then disc := 99;
  else code := null;
  end if;
  return jsonb_build_object(
    'vehicle_id', v.id, 'hub_id', v.hub_id, 'name', v.name, 'days', days, 'rent', rent, 'discount', disc,
    'taxes', round((rent - disc) * 0.18)::int, 'deposit', v.deposit,
    'total', rent - disc + round((rent - disc) * 0.18)::int + v.deposit, 'coupon', code);
end $$;
revoke all on function public.quote_trip(text, timestamptz, timestamptz, text) from public, anon;
grant execute on function public.quote_trip(text, timestamptz, timestamptz, text) to authenticated, service_role;

-- 4. From now on bookings are created only by the payment server after a successful payment.
drop policy if exists "create own booking" on public.bookings;

-- Check
select 'payments ready' as status, count(*) as payment_orders from public.payment_orders;
