-- =============================================================
-- GoWheels · Supabase database (Phase 1)
-- Supabase dashboard → SQL Editor → New query → paste this whole file → Run
-- ⚠️ Running this again DELETES all GoWheels data (tables are recreated).
-- After this file, also run supabase/storage.sql (photo & document uploads).
-- =============================================================

create extension if not exists btree_gist;

-- Clean re-run
drop table if exists public.saved cascade;
drop table if exists public.bookings cascade;
drop table if exists public.vehicles cascade;
drop table if exists public.listings cascade;
drop table if exists public.hubs cascade;
drop table if exists public.profiles cascade;
drop sequence if exists public.booking_no;

-- ---------- Profiles (one row per user, created automatically on sign up) ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  email text not null default '',
  dob text not null default '',
  gender text not null default 'Male',
  emergency text not null default '',
  docs jsonb not null default '{"dlFront": false, "dlBack": false, "idProof": false}',
  prefs jsonb not null default '{"trips": true, "offers": false, "whatsapp": true, "language": "English"}',
  payout jsonb,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data ->> 'name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- True for admins and for the Supabase dashboard / server (not a normal app user)
create or replace function public.can_override() returns boolean
language sql stable as $$
  select current_user not in ('anon', 'authenticated') or public.is_admin();
$$;

-- Users cannot make themselves admin
create or replace function public.protect_profile() returns trigger
language plpgsql as $$
begin
  if not public.can_override() then new.is_admin := old.is_admin; end if;
  return new;
end $$;
create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile();

-- ---------- Hubs ----------
create table public.hubs (
  id text primary key,
  name text not null,
  area text not null,
  timings text not null,
  city text not null default 'Bengaluru'
);

-- ---------- Host listings (owner adds own vehicle → admin approves) ----------
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type text not null check (type in ('car', 'bike')),
  brand text not null,
  model text not null,
  year int not null,
  fuel text not null,
  transmission text not null,
  reg text not null default '',
  photos text[] not null default '{}',
  price int not null check (price > 0),
  hub_id text not null references public.hubs (id),
  docs jsonb not null default '{"rc": false, "insurance": false, "puc": false}',
  status text not null default 'review' check (status in ('review', 'live', 'rejected')),
  available boolean not null default true,
  blocked_dates date[] not null default '{}',
  earned int not null default 0,
  created_at timestamptz not null default now()
);

-- Only admins can change status / earnings
create or replace function public.protect_listing() returns trigger
language plpgsql as $$
begin
  if not public.can_override() then
    if tg_op = 'INSERT' then
      new.status := 'review'; new.earned := 0;
    else
      new.status := old.status; new.earned := old.earned; new.owner_id := old.owner_id;
    end if;
  end if;
  return new;
end $$;
create trigger listings_protect before insert or update on public.listings
  for each row execute function public.protect_listing();

-- ---------- Vehicles (what customers see and book) ----------
create table public.vehicles (
  id text primary key,
  name text not null,
  type text not null check (type in ('car', 'bike')),
  category text not null,
  year int not null,
  fuel text not null,
  transmission text not null,
  seats int not null,
  reg text not null,
  price_per_day int not null,
  price_per_hour int not null,
  deposit int not null,
  free_km_per_day int not null,
  extra_km int not null,
  rating numeric(2, 1) not null default 0,
  trips int not null default 0,
  hub_id text not null references public.hubs (id),
  host_name text,
  tag text,
  listing_id uuid unique references public.listings (id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- When admin sets a listing to 'live', it automatically appears as a bookable vehicle.
create or replace function public.sync_listing_vehicle() returns trigger
language plpgsql security definer set search_path = public as $$
declare host text;
begin
  if new.status = 'live' then
    select nullif(split_part(name, ' ', 1), '') || ' ' || coalesce(left(nullif(split_part(name, ' ', 2), ''), 1) || '.', '')
      into host from public.profiles where id = new.owner_id;
    insert into public.vehicles (id, name, type, category, year, fuel, transmission, seats, reg,
      price_per_day, price_per_hour, deposit, free_km_per_day, extra_km, hub_id, host_name, listing_id, active)
    values ('h' || left(replace(new.id::text, '-', ''), 8), new.brand || ' ' || new.model, new.type,
      case when new.type = 'car' then 'Car' else 'Bike' end, new.year, new.fuel, new.transmission,
      case when new.type = 'car' then 5 else 2 end, new.reg, new.price, greatest(new.price / 10, 1),
      case when new.type = 'car' then 3000 else 1500 end, case when new.type = 'car' then 300 else 200 end,
      case when new.type = 'car' then 12 else 5 end, new.hub_id, coalesce(trim(host), 'Host'), new.id, new.available)
    on conflict (listing_id) do update set
      name = excluded.name, year = excluded.year, fuel = excluded.fuel, transmission = excluded.transmission,
      reg = excluded.reg, price_per_day = excluded.price_per_day, price_per_hour = excluded.price_per_hour,
      hub_id = excluded.hub_id, active = excluded.active;
  else
    update public.vehicles set active = false where listing_id = new.id;
  end if;
  return new;
end $$;
create trigger listings_sync after insert or update on public.listings
  for each row execute function public.sync_listing_vehicle();

create or replace function public.unlist_vehicle() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.vehicles set active = false where listing_id = old.id;
  return old;
end $$;
create trigger listings_unlist before delete on public.listings
  for each row execute function public.unlist_vehicle();

-- ---------- Bookings ----------
create sequence public.booking_no start 10600;

create table public.bookings (
  id text primary key default ('GW-' || nextval('public.booking_no')),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  vehicle_id text not null references public.vehicles (id),
  hub_id text not null references public.hubs (id),
  pickup timestamptz not null,
  dropoff timestamptz not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'ongoing', 'completed', 'cancelled')),
  rent int not null,
  discount int not null default 0,
  taxes int not null,
  deposit int not null,
  total int not null,
  coupon text,
  paid_via text not null default '',
  booked_at timestamptz not null default now(),
  rated boolean not null default false,
  rating int,
  review text,
  cancel_reason text,
  refund int,
  check (dropoff > pickup),
  -- The same vehicle can never be booked twice for overlapping times
  constraint no_double_booking exclude using gist (
    vehicle_id with =, tstzrange(pickup, dropoff) with &&
  ) where (status in ('confirmed', 'ongoing'))
);

-- Customers cannot change who owns a booking or mark it completed themselves
create or replace function public.protect_booking() returns trigger
language plpgsql as $$
begin
  if not public.can_override() then
    if tg_op = 'INSERT' then
      new.status := 'confirmed'; new.user_id := auth.uid();
    else
      new.user_id := old.user_id; new.vehicle_id := old.vehicle_id; new.pickup := old.pickup;
      if new.status not in (old.status, 'cancelled') then new.status := old.status; end if;
    end if;
  end if;
  return new;
end $$;
create trigger bookings_protect before insert or update on public.bookings
  for each row execute function public.protect_booking();

-- Which vehicles are already booked in a time window (used by search; reveals no personal data)
create or replace function public.busy_vehicles(p_from timestamptz, p_to timestamptz)
returns setof text language sql stable security definer set search_path = public as $$
  select distinct vehicle_id from public.bookings
  where status in ('confirmed', 'ongoing') and tstzrange(pickup, dropoff) && tstzrange(p_from, p_to);
$$;

-- ---------- Saved vehicles ----------
create table public.saved (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  vehicle_id text not null references public.vehicles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, vehicle_id)
);

-- =============================================================
-- Row Level Security: every user only sees their own data
-- =============================================================
alter table public.profiles enable row level security;
alter table public.hubs enable row level security;
alter table public.vehicles enable row level security;
alter table public.listings enable row level security;
alter table public.bookings enable row level security;
alter table public.saved enable row level security;

create policy "hubs readable by all" on public.hubs for select using (true);
create policy "admin manages hubs" on public.hubs for all using (public.is_admin()) with check (public.is_admin());

-- Inactive vehicles stay readable so old bookings still show them; the app only lists active ones
create policy "vehicles readable by all" on public.vehicles for select using (true);
create policy "admin manages vehicles" on public.vehicles for all using (public.is_admin()) with check (public.is_admin());

create policy "own profile" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "update own profile" on public.profiles for update using (id = auth.uid() or public.is_admin());

create policy "own listings" on public.listings for select using (owner_id = auth.uid() or public.is_admin());
create policy "add own listing" on public.listings for insert with check (owner_id = auth.uid());
create policy "edit own listing" on public.listings for update using (owner_id = auth.uid() or public.is_admin());
create policy "delete own listing" on public.listings for delete using (owner_id = auth.uid() or public.is_admin());

create policy "own bookings" on public.bookings for select using (user_id = auth.uid() or public.is_admin());
create policy "create own booking" on public.bookings for insert with check (user_id = auth.uid());
create policy "update own booking" on public.bookings for update using (user_id = auth.uid() or public.is_admin());

create policy "own saved" on public.saved for all using (user_id = auth.uid()) with check (user_id = auth.uid());

grant execute on function public.busy_vehicles(timestamptz, timestamptz) to anon, authenticated;

-- =============================================================
-- Starter data (same as the app's demo data)
-- =============================================================
insert into public.hubs (id, name, area, timings) values
  ('indiranagar', 'Indiranagar Hub', '100 Ft Road', '8 AM–10 PM'),
  ('koramangala', 'Koramangala Hub', '5th Block', '7 AM–11 PM'),
  ('hsr', 'HSR Layout Hub', 'Sector 2', '8 AM–10 PM'),
  ('whitefield', 'Whitefield Hub', 'ITPL Main Rd', '8 AM–9 PM');

insert into public.vehicles (id, name, type, category, year, fuel, transmission, seats, reg, price_per_day, price_per_hour, deposit, free_km_per_day, extra_km, rating, trips, hub_id, host_name, tag) values
  ('v1', 'Maruti Swift', 'car', 'Hatchback', 2023, 'Petrol', 'Manual', 5, 'KA 05 MN 8812', 1499, 129, 2000, 300, 10, 4.8, 210, 'indiranagar', null, 'Best value'),
  ('v2', 'Hyundai Creta', 'car', 'SUV', 2024, 'Diesel', 'Automatic', 5, 'KA 01 AB 1234', 2799, 219, 3000, 300, 12, 4.7, 128, 'indiranagar', 'Amit S.', 'Popular'),
  ('v3', 'Tata Nexon EV', 'car', 'SUV', 2024, 'Electric', 'Automatic', 5, 'KA 01 EV 2210', 2499, 199, 3000, 250, 12, 4.9, 96, 'indiranagar', null, null),
  ('v4', 'Honda City', 'car', 'Sedan', 2024, 'Petrol', 'Automatic', 5, 'KA 01 HC 4410', 2299, 179, 3000, 300, 12, 4.6, 140, 'hsr', 'Neha G.', null),
  ('v5', 'Toyota Innova Crysta', 'car', 'MUV', 2023, 'Diesel', 'Manual', 7, 'KA 51 TI 0098', 3999, 299, 5000, 300, 15, 4.8, 88, 'koramangala', null, null),
  ('v6', 'Hyundai i20', 'car', 'Hatchback', 2023, 'Petrol', 'Manual', 5, 'KA 03 HI 2201', 1699, 139, 2000, 300, 10, 4.5, 64, 'koramangala', null, null),
  ('b1', 'Royal Enfield Classic 350', 'bike', 'Premium bike', 2024, 'Petrol', 'Manual', 2, 'KA 03 RE 7781', 1199, 119, 3000, 200, 6, 4.8, 152, 'koramangala', 'Vikas R.', 'Popular'),
  ('b2', 'Honda Activa 6G', 'bike', 'Scooter', 2023, 'Petrol', 'Automatic', 2, 'KA 03 HX 5521', 499, 49, 1000, 150, 4, 4.6, 300, 'indiranagar', null, 'Best value'),
  ('b3', 'Bajaj Pulsar NS200', 'bike', 'Bike 150–200cc', 2024, 'Petrol', 'Manual', 2, 'KA 05 BP 3321', 799, 79, 1500, 200, 5, 4.7, 110, 'indiranagar', null, null),
  ('b4', 'TVS Jupiter', 'bike', 'Scooter', 2023, 'Petrol', 'Automatic', 2, 'KA 01 TJ 6610', 449, 45, 1000, 150, 4, 4.5, 75, 'hsr', null, null);

-- Permissions for the app (Supabase usually sets these already; harmless to repeat)
grant usage on schema public to anon, authenticated;
grant select on public.hubs, public.vehicles to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.listings, public.bookings, public.saved, public.hubs, public.vehicles to authenticated;
grant usage on sequence public.booking_no to authenticated;

-- Re-create profiles for users who signed up before this script was (re-)run
insert into public.profiles (id, email, name)
select id, coalesce(email, ''), coalesce(raw_user_meta_data ->> 'name', '') from auth.users
on conflict (id) do nothing;
